/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response } from 'express'

import { reviewsCollection } from '../data/mongodb'
import * as security from '../lib/insecurity'
import * as utils from '../lib/utils'

export function createProductReviews () {
  return async (req: Request, res: Response) => {
    const user = security.authenticatedUsers.from(req)
    if (!user?.data?.email) {
      return res.status(401).json({ status: 'error', message: 'Login required' })
    }
    // patched: the author is taken from the verified session, never from the request body,
    // so a review can no longer be posted under someone else's identity (fixes forgedReviewChallenge
    // — the challenge can no longer be solved, which is the point of the fix)

    try {
      await reviewsCollection.insert({
        product: req.params.id,
        message: req.body.message,
        author: user.data.email,
        likesCount: 0,
        likedBy: []
      })
      return res.status(201).json({ status: 'success' })
    } catch (err: unknown) {
      return res.status(500).json(utils.getErrorMessage(err))
    }
  }
}
