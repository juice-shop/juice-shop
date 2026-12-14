/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'
import * as security from '../lib/insecurity'
import { UserModel } from '../models/user'
import * as utils from '../lib/utils'
import { type LoginThrottle } from '../lib/loginThrottle'
import { securityLog } from '../lib/logger'

// `throttle` must also run as middleware before this handler (see server.ts) so blocked attempts
// never reach the database.
export function login (throttle: LoginThrottle) {
  return (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body ?? {}
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(401).send('Invalid email or password.')
      return
    }
    // Look the user up by e-mail only; the password is checked in code, never in SQL.
    UserModel.findOne({ where: { email } })
      .then(async (candidate) => {
        if (candidate === null || !security.verifyPassword(password, candidate.password)) {
          throttle.recordFailure(email)
          securityLog('login.failure', { email, ip: req.ip })
          res.status(401).send('Invalid email or password.')
          return
        }
        // Migrate legacy unsalted MD5 values: the model setter stores hashPassword(password).
        if (security.isLegacyPasswordHash(candidate.password)) {
          await candidate.update({ password })
        }
        throttle.recordSuccess(email)
        const user = utils.queryResultToJson(candidate.toJSON())
        const authenticatedUser = { data: user.data }
        const token = security.authorize(authenticatedUser)
        security.authenticatedUsers.put(token, authenticatedUser)
        securityLog('login.success', { id: candidate.id, email: candidate.email, ip: req.ip })
        res.json({ authentication: { token, umail: user.data.email } })
      }).catch((error: Error) => {
        next(error)
      })
  }
}
