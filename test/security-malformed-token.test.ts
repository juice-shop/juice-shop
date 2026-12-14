/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC12 (session middleware failure turns the request into a 500).
// Reproduces PoC G37 from .spec/security/audit/poc/: a guest sends `Cookie: token=j:1`
// (cookie-parser turns the "j:" JSON cookie into the number 1) to public routes.

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../server'
import { UserModel } from '../models/user'
import { unquote } from '../lib/utils'
import { authorize } from '../lib/insecurity'

let app: Express
let customerId: number

const customer = { email: 'rc12-customer@juice-sh.op', password: 'rc12-customer-pass', role: 'customer' }

before(async () => {
  app = (await createApp({ inMemoryDb: true })).app
  customerId = (await UserModel.create(customer)).id
})

void describe('RC12: malformed session token is ignored, not a 500', () => {
  void it('G37: guest GET /api/Products with Cookie token=j:1 answers 200 with the listing', async () => {
    const res = await request(app).get('/api/Products').set('Cookie', 'token=j:1')
    assert.equal(res.status, 200)
    assert.equal(res.body.status, 'success')
    assert.ok(Array.isArray(res.body.data), 'product listing missing')
  })

  void it('G37: POST /rest/user/login with Cookie token=j:1 and valid credentials answers 200', async () => {
    const res = await request(app)
      .post('/rest/user/login')
      .set('Cookie', 'token=j:1')
      .send({ email: customer.email, password: customer.password })
    assert.equal(res.status, 200)
    assert.equal(typeof res.body.authentication?.token, 'string')
  })

  void it('GET /api/Products with a non-JWT Bearer value answers 200', async () => {
    const res = await request(app).get('/api/Products').set('Authorization', 'Bearer abc.def')
    assert.equal(res.status, 200)
    assert.ok(Array.isArray(res.body.data))
  })

  void it('a non-string token cookie does not hide a valid Bearer token from the session middleware', async () => {
    const token = authorize({ data: { id: customerId, email: customer.email, role: customer.role }, nonce: randomUUID() })

    const res = await request(app).get('/api/Products')
      .set('Cookie', 'token=j:1')
      .set('Authorization', `Bearer ${token}`)
    assert.equal(res.status, 200)
    const cookies = ([] as string[]).concat((res.headers['set-cookie'] as unknown as string[] | undefined) ?? [])
    assert.ok(cookies.some(c => c.startsWith(`token=${token}`)), 'Bearer session was not picked up')
  })

  void it('utils.unquote returns non-string input unchanged without throwing', () => {
    assert.equal(unquote(1 as unknown as string), 1)
    assert.equal(unquote(undefined as unknown as string), undefined)
    const obj = { a: 1 }
    assert.equal(unquote(obj as unknown as string), obj)
    assert.equal(unquote('"abc"'), 'abc')
  })
})
