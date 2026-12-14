/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response } from 'express'
import * as security from '../lib/insecurity'

export function retrieveLoggedInUser () {
  return (req: Request, res: Response) => {
    let user
    if (security.verify(req.cookies.token)) {
      user = security.authenticatedUsers.get(req.cookies.token)
    }
    res.json({ user: { id: user?.data?.id, email: user?.data?.email, role: user?.data?.role } })
  }
}
