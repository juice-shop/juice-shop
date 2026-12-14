/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response } from 'express'
import * as security from '../lib/insecurity'
import * as utils from '../lib/utils'

// Revokes the session token (Bearer header or `token` cookie) server-side and clears the cookie.
// Only tokens with a valid signature and unexpired `exp` are stored as revoked, so arbitrary input
// cannot grow the revocation list.
export function logout () {
  return (req: Request, res: Response) => {
    const candidates = [utils.jwtFrom(req), req.cookies?.token]
    for (const token of candidates) {
      if (typeof token === 'string' && security.verifyToken(token) !== undefined) {
        security.revokeToken(token)
      }
    }
    res.clearCookie('token', security.SESSION_COOKIE_OPTIONS)
    res.status(204).end()
  }
}
