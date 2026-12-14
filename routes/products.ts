/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'
import { ProductModel } from '../models/product'
import * as utils from '../lib/utils'

export function listProducts () {
  return (req: Request, res: Response, next: NextFunction) => {
    ProductModel.findAll().then(products => res.json(utils.queryResultToJson(products))).catch(next)
  }
}

export function createProduct () {
  return (req: Request, res: Response, next: NextFunction) => {
    // Allowlist: id, timestamps and deletedAt stay server-managed.
    ProductModel.create(req.body, { fields: ['name', 'description', 'price'] }).then(product => res.status(201).json(utils.queryResultToJson(product))).catch(next)
  }
}

export function updateProduct () {
  return (req: Request, res: Response, next: NextFunction) => {
    ProductModel.findByPk(req.params.id).then(async product => {
      if (!product) {
        res.status(404).json({ status: 'error', message: 'Not Found' })
        return
      }
      await product.update(req.body, { fields: ['name', 'description', 'price'] })
      res.json(utils.queryResultToJson(product))
    }).catch(next)
  }
}
