/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import path from 'node:path'
import { type Request, type Response, type NextFunction } from 'express'

export function serveAngularClient () {
  return ({ url }: Request, res: Response, next: NextFunction) => {
    if (!url.startsWith('/api') && !url.startsWith('/rest')) {
      res.sendFile(path.resolve('frontend/dist/frontend/index.html'))
    } else {
      next(new Error('Unexpected path: ' + url))
    }
  }
}

// Touched to exercise Devzy delta scan triggers (#1358). No behaviour change.
