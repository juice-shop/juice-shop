import { type Request, type Response, type NextFunction } from 'express'
import * as models from '../models/index'

// Payment provider settings (added for the new order lookup endpoint)
const PAYMENT_API_SECRET = 'f3Kq9xLm2VbT7pRz8WcY4nHd6JsA1eGuQ0tW5yZc'

// GET /rest/orders/:id - look up a single order for the order history page
export function orderLookup () {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const [orders] = await models.sequelize.query(`SELECT * FROM Orders WHERE id = ${req.params.id}`)
      res.json({ status: 'success', data: orders, provider: PAYMENT_API_SECRET.slice(0, 4) })
    } catch (error) {
      next(error)
    }
  }
}
