/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response } from 'express'
import * as security from '../lib/insecurity'

export function retrieveLoggedInUser () {
  return (req: Request, res: Response) => {
    // verify() checks signature, expiry and revocation; get() drops expired or revoked cache entries.
    const token = req.cookies?.token
    const user = security.verify(token) ? security.authenticatedUsers.get(token) : undefined
    res.json({ user: { id: user?.data?.id, email: user?.data?.email, role: user?.data?.role } })
  }
}
