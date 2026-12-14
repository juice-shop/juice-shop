/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import fs from 'node:fs'
import crypto from 'node:crypto'
import { type Request, type Response, type NextFunction } from 'express'
import { expressjwt } from 'express-jwt'
import jwt from 'jsonwebtoken'
import jws from 'jws'
import * as utils from './utils'

export const publicKey = fs.readFileSync('encryptionkeys/jwt.pub', 'utf8')
const privateKey = '-----BEGIN RSA PRIVATE KEY-----\r\nMIICXAIBAAKBgQDNwqLEe9wgTXCbC7+RPdDbBbeqjdbs4kOPOIGzqLpXvJXlxxW8iMz0EaM4BKUqYsIa+ndv3NAn2RxCd5ubVdJJcX43zO6Ko0TFEZx/65gY3BE0O6syCEmUP4qbSd6exou/F+WTISzbQ5FBVPVmhnYhG/kpwt/cIxK5iUn5hm+4tQIDAQABAoGBAI+8xiPoOrA+KMnG/T4jJsG6TsHQcDHvJi7o1IKC/hnIXha0atTX5AUkRRce95qSfvKFweXdJXSQ0JMGJyfuXgU6dI0TcseFRfewXAa/ssxAC+iUVR6KUMh1PE2wXLitfeI6JLvVtrBYswm2I7CtY0q8n5AGimHWVXJPLfGV7m0BAkEA+fqFt2LXbLtyg6wZyxMA/cnmt5Nt3U2dAu77MzFJvibANUNHE4HPLZxjGNXN+a6m0K6TD4kDdh5HfUYLWWRBYQJBANK3carmulBwqzcDBjsJ0YrIONBpCAsXxk8idXb8jL9aNIg15Wumm2enqqObahDHB5jnGOLmbasizvSVqypfM9UCQCQl8xIqy+YgURXzXCN+kwUgHinrutZms87Jyi+D8Br8NY0+Nlf+zHvXAomD2W5CsEK7C+8SLBr3k/TsnRWHJuECQHFE9RA2OP8WoaLPuGCyFXaxzICThSRZYluVnWkZtxsBhW2W8z1b8PvWUE7kMy7TnkzeJS2LSnaNHoyxi7IaPQUCQCwWU4U+v4lD7uYBw00Ga/xt+7+UqFPlPVdz1yyr4q24Zxaw0LgmuEvgU5dycq8N7JxjTubX0MIRR+G9fmDBBl8=\r\n-----END RSA PRIVATE KEY-----'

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
// The bundled 1024-bit keypair is replaced by RC05; until then jsonwebtoken 9 needs allowInsecureKeySizes to sign with it.
export const authorize = (user = {}) => jwt.sign(user, privateKey, { expiresIn: '6h', algorithm: 'RS256', allowInsecureKeySizes: true })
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
