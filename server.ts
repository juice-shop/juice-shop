/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import http from 'node:http'
import express, { type Express, type Request, type Response, type NextFunction } from 'express'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import { ValidationError } from 'sequelize'
import * as security from './lib/insecurity'
import { errorLog } from './lib/logger'
import { sequelize, createSequelize, initModels, setSequelize } from './models/index'
import { datacreator, provisionAdmin } from './data/datacreator'
import { login } from './routes/login'
import { createLoginThrottle } from './lib/loginThrottle'
import { logout } from './routes/logout'
import { retrieveLoggedInUser } from './routes/currentUser'
import { searchProducts } from './routes/search'
import { listProducts, createProduct, updateProduct } from './routes/products'

export function configureApp (app: Express) {
  app.use(helmet())
  app.use(express.json())
  app.use(cookieParser())
  app.use(express.static('public'))
  app.use(security.updateAuthenticatedUsers())

  const loginThrottle = createLoginThrottle()
  app.post('/rest/user/login', loginThrottle.middleware(), login(loginThrottle))
  app.post('/rest/user/logout', logout())
  app.get('/rest/user/whoami', retrieveLoggedInUser())
  app.get('/rest/products/search', searchProducts())

  app.post('/api/Products', security.isAuthorized(), security.requireRole('admin'))
  app.put('/api/Products/:id', security.isAuthorized(), security.requireRole('admin'))
  app.get('/api/Products', listProducts())
  app.post('/api/Products', createProduct())
  app.put('/api/Products/:id', updateProduct())

  app.use((req: Request, res: Response) => {
    res.status(404).json({ status: 'error', message: 'Not Found' })
  })
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof ValidationError) {
      res.status(400).json({ status: 'error', message: http.STATUS_CODES[400] })
      return
    }
    const status = Number.isInteger(err?.status) && err.status >= 400 && err.status < 500 ? err.status : 500
    if (status === 500) errorLog(err, req)
    res.status(status).json({ status: 'error', message: http.STATUS_CODES[status] })
  })
}

// Demo seed (fixed, publicly known credentials) and the destructive `sync({ force: true })` only run
// by explicit opt-in: `options.seed === true` or SEED_DEMO_DATA=true. Development only.
export async function createApp (options?: { inMemoryDb?: boolean, seed?: boolean }) {
  const seq = options?.inMemoryDb ? createSequelize({ inMemory: true }) : sequelize
  if (options?.inMemoryDb) {
    initModels(seq)
    setSequelize(seq)
  }
  const app = express()
  configureApp(app)
  const seed = options?.seed === true || process.env.SEED_DEMO_DATA === 'true'
  if (seed) {
    await seq.sync({ force: true })
    await datacreator()
  } else {
    await seq.sync()
  }
  await provisionAdmin()
  return { app, sequelize: seq }
}

export async function start () {
  const { app } = await createApp()
  const port = Number(process.env.PORT ?? 3000)
  app.listen(port, () => { console.log(`Server listening on port ${port}`) })
}
