/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import crypto from 'node:crypto'
import { type Request, type Response, type NextFunction } from 'express'
import { expressjwt } from 'express-jwt'
import jwt from 'jsonwebtoken'
import jws from 'jws'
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

export const hash = (data: string) => crypto.createHash('md5').update(data).digest('hex')

// Single allowlist for every JWT verification: the algorithm is never taken from the token header.
export const JWT_ALGORITHMS: jwt.Algorithm[] = ['RS256']

export const isAuthorized = () => expressjwt({ secret: publicKey, algorithms: JWT_ALGORITHMS })

// Must run after isAuthorized(): express-jwt 8 places the verified payload on req.auth.
export const requireRole = (role: string) => (req: Request, res: Response, next: NextFunction) => {
  const actual = (req as Request & { auth?: { data?: { role?: unknown } } }).auth?.data?.role
  if (typeof actual !== 'string' || actual !== role) {
    res.status(403).json({ status: 'error', message: 'Forbidden' })
    return
  }
  next()
}
export const authorize = (user = {}) => jwt.sign(user, privateKey, { expiresIn: '6h', algorithm: 'RS256' })
export const verify = (token?: string): boolean => {
  if (!token || typeof token !== 'string') return false
  try {
    return jws.verify(token, JWT_ALGORITHMS[0], publicKey)
  } catch {
    return false
  }
}

export const authenticatedUsers = {
  tokenMap: {} as Record<string, ResponseWithUser>,
  put: function (token: string, user: ResponseWithUser) {
    this.tokenMap[token] = user
  },
  get: function (token?: string) {
    return token ? this.tokenMap[utils.unquote(token)] : undefined
  }
}

export const updateAuthenticatedUsers = () => (req: Request, res: Response, next: NextFunction) => {
  const token = req.cookies.token || utils.jwtFrom(req)
  if (token && authenticatedUsers.get(token) === undefined) {
    jwt.verify(token, publicKey, { algorithms: JWT_ALGORITHMS }, (err: jwt.VerifyErrors | null, decoded: any) => {
      if (err === null && decoded?.data !== undefined) {
        authenticatedUsers.put(token, decoded)
        res.cookie('token', token)
      }
    })
  }
  next()
}
