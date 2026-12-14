/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC11 (product body persisted without validation nor attribute allowlist).
// Reproduces PoCs G23 and G24 from .spec/security/audit/poc/. Since RC03 the write routes need an
// admin Bearer token, so the attacks are replayed with an admin created by the test.

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../server'
import { ProductModel } from '../models/product'
import { UserModel } from '../models/user'

let app: Express
let token: string
let productId: number

const admin = { email: 'rc11-admin@juice-sh.op', password: 'rc11-admin-pass', role: 'admin' }

const original = {
  name: 'RC11 Regression Apple Juice',
  description: 'Product created by the RC11 regression test',
  price: 3.3
}

before(async () => {
  app = (await createApp({ inMemoryDb: true })).app
  await UserModel.create(admin)
  const product = await ProductModel.create(original)
  productId = product.id
  const res = await request(app).post('/rest/user/login').send({ email: admin.email, password: admin.password })
  assert.equal(res.status, 200, 'admin login failed')
  token = res.body?.authentication?.token
  assert.equal(typeof token, 'string')
})

void describe('RC11: product body is validated and restricted to allowed attributes', () => {
  void it('G23: PUT with a 2000-char name and a negative price is rejected (400, product unchanged)', async () => {
    const res = await request(app)
      .put(`/api/Products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'A'.repeat(2000), description: 'g23', price: -99999.99 })
    assert.equal(res.status, 400)
    assert.equal(res.body?.message, 'Bad Request')
    const product = await ProductModel.findByPk(productId)
    assert.ok(product, 'product disappeared')
    assert.equal(product.name, original.name)
    assert.equal(product.description, original.description)
    assert.equal(Number(product.price), original.price)
  })

  void it('G24: PUT with only deletedAt does not soft-delete the product', async () => {
    await request(app)
      .put(`/api/Products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ deletedAt: '2000-01-01 00:00:00.000 +00:00' })
    const list = await request(app).get('/api/Products')
    assert.equal(list.status, 200)
    const ids = (list.body?.data ?? []).map((p: { id: number }) => p.id)
    assert.ok(ids.includes(productId), 'product vanished from GET /api/Products')
    const product = await ProductModel.findByPk(productId, { paranoid: false })
    assert.ok(product, 'product not found')
    assert.equal(product.getDataValue('deletedAt' as any), null)
  })

  void it('POST with a negative price is rejected (400, nothing created)', async () => {
    const name = 'RC11 negative price product'
    const res = await request(app)
      .post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name, description: 'negative', price: -1 })
    assert.equal(res.status, 400)
    assert.equal(await ProductModel.count({ where: { name }, paranoid: false }), 0)
  })

  void it('POST with extra id and deletedAt creates the product ignoring those fields', async () => {
    const name = 'RC11 mass assignment product'
    const forcedId = 987654
    const res = await request(app)
      .post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ id: forcedId, name, description: 'extra fields', price: 2, deletedAt: '2000-01-01 00:00:00.000 +00:00' })
    assert.equal(res.status, 201)
    const created = await ProductModel.findAll({ where: { name }, paranoid: false })
    assert.equal(created.length, 1)
    assert.notEqual(created[0].id, forcedId)
    assert.equal(await ProductModel.findByPk(forcedId, { paranoid: false }), null)
    assert.equal(created[0].getDataValue('deletedAt' as any), null)
  })
})
