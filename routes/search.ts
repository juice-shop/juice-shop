/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'
import { Op } from 'sequelize'
import * as utils from '../lib/utils'
import { ProductModel } from '../models/product'

export function searchProducts () {
  return (req: Request, res: Response, next: NextFunction) => {
    const q = req.query.q
    let criteria = typeof q === 'string' && q !== 'undefined' ? q : ''
    criteria = criteria.substring(0, 200)
    const pattern = `%${criteria}%`
    ProductModel.findAll({
      where: { [Op.or]: [{ name: { [Op.like]: pattern } }, { description: { [Op.like]: pattern } }] },
      order: [['name', 'ASC']]
    })
      .then((products) => {
        res.json(utils.queryResultToJson(products))
      }).catch((error: Error) => {
        next(error)
      })
  }
}
