/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC02 (raw SQL with interpolated input in login and search).
// Reproduces PoCs G01, G22, E001 and E002 from .spec/security/audit/poc/.

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../server'
import { UserModel } from '../models/user'
import { ProductModel } from '../models/product'

let app: Express

const adminEmail = 'rc02-admin@sandbox.test'
const adminPassword = 'rc02-admin-S3cret!'
const customerEmail = 'rc02-customer@sandbox.test'
const productName = 'RC02 Regression Kiwi Juice'

const createdUsers: Array<{ email: string, password: string }> = []

before(async () => {
  app = (await createApp({ inMemoryDb: true })).app
  const admin = await UserModel.create({ email: adminEmail, password: adminPassword, role: 'admin' })
  const customer = await UserModel.create({ email: customerEmail, password: 'rc02-customer-pw', role: 'customer' })
  createdUsers.push({ email: admin.email, password: admin.password }, { email: customer.email, password: customer.password })
  await ProductModel.create({ name: productName, description: 'Product created by the RC02 regression test', price: 2.5 })
})

const assertNoToken = (res: request.Response) => {
  assert.equal(res.status, 401)
  assert.equal(res.body?.authentication?.token, undefined)
}

void describe('RC02: SQL injection in login and search', () => {
  void it('G01: email "\' OR 1=1--" does not authenticate', async () => {
    const res = await request(app).post('/rest/user/login').send({ email: "' OR 1=1--", password: 'not-the-password' })
    assertNoToken(res)
  })

  void it('G22: email "\' OR 1=1-- " does not authenticate', async () => {
    const res = await request(app).post('/rest/user/login').send({ email: "' OR 1=1-- ", password: 'anything' })
    assertNoToken(res)
  })

  void it('E001: admin email followed by "\'--" with a wrong password does not authenticate', async () => {
    const res = await request(app).post('/rest/user/login').send({ email: `${adminEmail}'--`, password: 'wrong-password-not-real' })
    assertNoToken(res)
  })

  void it('E002: UNION SELECT * FROM Users in search q does not leak users', async () => {
    const res = await request(app).get('/rest/products/search').query({ q: "')) UNION SELECT * FROM Users--" })
    assert.ok(res.status < 500, `unexpected status ${res.status}`)
    const items: any[] = Array.isArray(res.body?.data) ? res.body.data : []
    const serialized = JSON.stringify(items)
    for (const user of createdUsers) {
      assert.ok(!serialized.includes(user.email), `search leaked e-mail ${user.email}`)
      assert.ok(!serialized.includes(user.password), `search leaked password hash of ${user.email}`)
    }
  })

  void it('legitimate search still returns the matching product', async () => {
    const res = await request(app).get('/rest/products/search').query({ q: productName })
    assert.equal(res.status, 200)
    assert.ok(res.body.data.some((p: any) => p.name === productName))
  })

  void it('legitimate login of the created admin still works', async () => {
    const res = await request(app).post('/rest/user/login').send({ email: adminEmail, password: adminPassword })
    assert.equal(res.status, 200)
    assert.equal(typeof res.body.authentication.token, 'string')
  })

  void it('non-string email is rejected with 401 or 400', async () => {
    for (const email of [{ $ne: null }, { or: [1] }, ['a'], 1]) {
      const res = await request(app).post('/rest/user/login').send({ email, password: adminPassword })
      assert.ok(res.status === 401 || res.status === 400, `email ${JSON.stringify(email)} -> ${res.status}`)
      assert.equal(res.body?.authentication?.token, undefined)
    }
  })

  void it('no route calls sequelize.query with a template string', () => {
    const dir = path.join(__dirname, '..', 'routes')
    for (const file of fs.readdirSync(dir)) {
      const source = fs.readFileSync(path.join(dir, file), 'utf8')
      assert.ok(!/sequelize\s*\.\s*query\s*\(\s*`/.test(source), `${file} calls sequelize.query with a template string`)
    }
  })
})
