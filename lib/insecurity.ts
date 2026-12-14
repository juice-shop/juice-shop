/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import crypto from 'node:crypto'
import { type Request, type Response, type NextFunction } from 'express'
import { expressjwt } from 'express-jwt'
import jwt from 'jsonwebtoken'
import * as utils from './utils'

// The signing key is never stored in the repository: it is injected at startup through JWT_PRIVATE_KEY
// (see .env.example for generation and rotation). The verification key is derived from it.
const loadPrivateKey = (): crypto.KeyObject => {
  const pem = process.env.JWT_PRIVATE_KEY
  if (!pem || pem.trim() === '') {
    throw new Error('JWT_PRIVATE_KEY is not set: provide the PEM-encoded RSA private key used to sign JWTs (see .env.example)')
  }
  try {
    return crypto.createPrivateKey(pem.replace(/\\n/g, '\n'))
  } catch (err) {
    throw new Error(`JWT_PRIVATE_KEY is not a valid PEM private key: ${(err as Error).message}`)
  }
}

const privateKey = loadPrivateKey()
export const publicKey = crypto.createPublicKey(privateKey).export({ type: 'spki', format: 'pem' }).toString()

interface ResponseWithUser {
  status?: string
  data: any
  iat?: number
  exp?: number
}

// Password storage: scrypt with a random 16-byte salt per call, stored as `scrypt$<salt hex>$<hash hex>`.
const SCRYPT_KEYLEN = 64
const SCRYPT_SALT_BYTES = 16
const LEGACY_MD5_FORMAT = /^[0-9a-f]{32}$/

export const hashPassword = (plain: string): string => {
  const salt = crypto.randomBytes(SCRYPT_SALT_BYTES)
  const derived = crypto.scryptSync(plain, salt, SCRYPT_KEYLEN)
  return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`
}

// True when the stored value is an unsalted MD5 digest from before the scrypt migration.
export const isLegacyPasswordHash = (stored: unknown): boolean =>
  typeof stored === 'string' && LEGACY_MD5_FORMAT.test(stored)

const safeEqual = (a: Buffer, b: Buffer) => a.length === b.length && crypto.timingSafeEqual(a, b)

// Constant-time comparison. Legacy MD5 values are accepted only so they can be rehashed on login.
export const verifyPassword = (plain: unknown, stored: unknown): boolean => {
  if (typeof plain !== 'string' || typeof stored !== 'string') return false
  if (isLegacyPasswordHash(stored)) {
    const legacy = crypto.createHash('md5').update(plain).digest()
    return safeEqual(legacy, Buffer.from(stored, 'hex'))
  }
  const parts = stored.split('$')
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false
  const [, saltHex, hashHex] = parts
  if (!/^[0-9a-f]+$/.test(saltHex) || !/^[0-9a-f]+$/.test(hashHex) || hashHex.length !== SCRYPT_KEYLEN * 2) return false
  const derived = crypto.scryptSync(plain, Buffer.from(saltHex, 'hex'), SCRYPT_KEYLEN)
  return safeEqual(derived, Buffer.from(hashHex, 'hex'))
}

// Single allowlist for every JWT verification: the algorithm is never taken from the token header.
export const JWT_ALGORITHMS: jwt.Algorithm[] = ['RS256']

export const isAuthorized = () => expressjwt({
  secret: publicKey,
  algorithms: JWT_ALGORITHMS,
  isRevoked: async (req: Request) => isTokenRevoked(utils.jwtFrom(req))
})

// Must run after isAuthorized(): express-jwt 8 places the verified payload on req.auth.
export const requireRole = (role: string) => (req: Request, res: Response, next: NextFunction) => {
  const actual = (req as Request & { auth?: { data?: { role?: unknown } } }).auth?.data?.role
  if (typeof actual !== 'string' || actual !== role) {
    res.status(403).json({ status: 'error', message: 'Forbidden' })
    return
  }
  next()
}
export const TOKEN_LIFETIME = '6h'

// Attributes for every write and clear of the `token` session cookie: not readable by JavaScript,
// sent only over HTTPS and never on cross-site requests.
export const SESSION_COOKIE_OPTIONS = { httpOnly: true, secure: true, sameSite: 'strict', path: '/' } as const
export const authorize = (user = {}) => jwt.sign(user, privateKey, { expiresIn: TOKEN_LIFETIME, algorithm: 'RS256' })

// Full verification: RS256 signature and expiry (jsonwebtoken checks `exp`). Returns the payload or undefined.
export const verifyToken = (token?: unknown): ResponseWithUser | undefined => {
  if (!token || typeof token !== 'string') return undefined
  try {
    const decoded = jwt.verify(utils.unquote(token), publicKey, { algorithms: JWT_ALGORITHMS })
    return typeof decoded === 'object' && decoded !== null ? decoded as ResponseWithUser : undefined
  } catch {
    return undefined
  }
}

export const verify = (token?: unknown): boolean => verifyToken(token) !== undefined && !isTokenRevoked(token)

const nowInSeconds = () => Math.floor(Date.now() / 1000)
const isExpired = (exp?: number) => typeof exp !== 'number' || exp <= nowInSeconds()
const expOf = (token: string): number | undefined => {
  const decoded = jwt.decode(token)
  return typeof decoded === 'object' && decoded !== null && typeof decoded.exp === 'number' ? decoded.exp : undefined
}

// Revoked tokens (logout), each kept only until its own `exp`: after that jwt.verify rejects it anyway.
// Keyed by a hash of the signed part (`header.payload`), never by the raw string: the base64url
// signature segment is malleable (re-encodings of the same bytes still pass jwt.verify), so a raw-string
// key would let a re-encoded copy of a revoked token through.
const revokedTokens = new Map<string, number>()

const revocationKey = (token: string): string => {
  const [header = '', payload = ''] = utils.unquote(token).split('.')
  return crypto.createHash('sha256').update(`${header}.${payload}`).digest('hex')
}

const pruneRevokedTokens = () => {
  for (const [key, exp] of revokedTokens) {
    if (isExpired(exp)) revokedTokens.delete(key)
  }
}

export const revokeToken = (token: string) => {
  const raw = utils.unquote(token)
  const exp = expOf(raw)
  pruneRevokedTokens()
  if (!isExpired(exp)) revokedTokens.set(revocationKey(raw), exp as number)
  authenticatedUsers.remove(raw)
}

export const isTokenRevoked = (token?: unknown): boolean => {
  if (!token || typeof token !== 'string') return false
  const key = revocationKey(token)
  const exp = revokedTokens.get(key)
  if (exp === undefined) return false
  if (isExpired(exp)) {
    revokedTokens.delete(key)
    return false
  }
  return true
}

// Session cache keyed by token. An entry lives at most until the token's `exp` and is dropped on revocation.
export const authenticatedUsers = {
  tokenMap: {} as Record<string, ResponseWithUser>,
  put: function (token: string, user: ResponseWithUser) {
    const raw = utils.unquote(token)
    this.tokenMap[raw] = { ...user, exp: user.exp ?? expOf(raw) }
  },
  get: function (token?: unknown): ResponseWithUser | undefined {
    if (!token || typeof token !== 'string') return undefined
    const raw = utils.unquote(token)
    const entry = this.tokenMap[raw]
    if (entry === undefined) return undefined
    if (isExpired(entry.exp) || isTokenRevoked(raw)) {
      this.remove(raw)
      return undefined
    }
    return entry
  },
  remove: function (token: string) {
    delete this.tokenMap[utils.unquote(token)]
  }
}

// Always re-verifies signature and expiry, even for tokens already cached.
// The `token` cookie is used only when it is a string; any failure reading or verifying the token
// treats it as absent, so this middleware never fails the request and calls next() exactly once.
export const updateAuthenticatedUsers = () => (req: Request, res: Response, next: NextFunction) => {
  try {
    const cookieToken: unknown = req.cookies?.token
    const token: unknown = typeof cookieToken === 'string' && cookieToken !== '' ? cookieToken : utils.jwtFrom(req)
    if (typeof token === 'string' && token !== '') {
      const raw = utils.unquote(token)
      const decoded = verifyToken(raw)
      if (decoded === undefined || decoded.data === undefined || isTokenRevoked(raw)) {
        authenticatedUsers.remove(raw)
      } else if (authenticatedUsers.get(raw) === undefined) {
        authenticatedUsers.put(raw, decoded)
        res.cookie('token', token, SESSION_COOKIE_OPTIONS)
      }
    }
  } catch {
    // Invalid token: proceed as an anonymous request.
  }
  next()
}
