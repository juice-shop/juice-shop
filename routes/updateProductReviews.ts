/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'

import * as security from '../lib/insecurity'
import * as db from '../data/mongodb'

export function updateProductReviews () {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = security.authenticatedUsers.from(req)
    if (!user?.data?.email) {
      res.status(401).json({ status: 'error', message: 'Login required' })
      return
    }
    // patched (noSqlReviewsChallenge): reject anything that isn't a plain string id, so a
    // query operator like {"$ne":-1} can't be smuggled into the selector to match every row.
    if (typeof req.body.id !== 'string') {
      res.status(400).json({ status: 'error', message: 'Invalid review id' })
      return
    }
    // patched (forgedReviewChallenge): the update is scoped to reviews authored by the caller,
    // and multi:false means one request can touch at most its one target row.
    db.reviewsCollection.update(
      { _id: req.body.id, author: user.data.email },
      { $set: { message: req.body.message } },
      { multi: false }
    ).then(
      (result: { modified: number, original: Array<{ author: any }> }) => {
        res.json(result)
      }, (err: unknown) => {
        res.status(500).json(err)
      })
  }
}
