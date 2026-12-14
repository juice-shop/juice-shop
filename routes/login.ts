/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'
import * as security from '../lib/insecurity'
import { UserModel } from '../models/user'
import * as utils from '../lib/utils'

export function login () {
  return (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body ?? {}
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(401).send('Invalid email or password.')
      return
    }
    UserModel.findOne({ where: { email, password: security.hash(password) } })
      .then((authenticatedUser) => {
        const user = utils.queryResultToJson(authenticatedUser?.toJSON())
        if (user.data?.id) {
          const authenticatedUser = { data: user.data }
          const token = security.authorize(authenticatedUser)
          security.authenticatedUsers.put(token, authenticatedUser)
          res.json({ authentication: { token, umail: user.data.email } })
        } else {
          res.status(401).send('Invalid email or password.')
        }
      }).catch((error: Error) => {
        next(error)
      })
  }
}
