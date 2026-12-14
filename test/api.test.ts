/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../server'

let app: Express

before(async () => {
  app = (await createApp({ inMemoryDb: true, seed: true })).app
})

void describe('API', () => {
  void it('logs in a seeded user', async () => {
    const res = await request(app).post('/rest/user/login').send({ email: 'jim@juice-sh.op', password: 'ncc-1701' })
    assert.equal(res.status, 200)
    assert.equal(typeof res.body.authentication.token, 'string')
  })

  void it('rejects a wrong password', async () => {
    const res = await request(app).post('/rest/user/login').send({ email: 'jim@juice-sh.op', password: 'wrong' })
    assert.equal(res.status, 401)
  })

  void it('returns the logged-in user', async () => {
    const login = await request(app).post('/rest/user/login').send({ email: 'jim@juice-sh.op', password: 'ncc-1701' })
    const res = await request(app).get('/rest/user/whoami').set('Cookie', 'token=' + login.body.authentication.token)
    assert.equal(res.body.user.email, 'jim@juice-sh.op')
  })

  void it('lists and searches products', async () => {
    const all = await request(app).get('/api/Products')
    assert.equal(all.body.data.length, 5)
    const search = await request(app).get('/rest/products/search?q=Apple')
    assert.equal(search.body.data.length, 1)
  })

  void it('requires authentication to create a product', async () => {
    const res = await request(app).post('/api/Products').send({ name: 'X', description: 'Y', price: 1 })
    assert.equal(res.status, 401)
  })

  void it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/nope')
    assert.equal(res.status, 404)
  })
})
