/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC03 (PUT /api/Products/:id mounted without the auth gate).
// Reproduces PoCs G07, E005 and F02 from .spec/security/audit/poc/.

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../server'
import { ProductModel } from '../models/product'

let app: Express

const original = {
  name: 'RC03 Regression Mango Juice',
  description: 'Product created by the RC03 regression test',
  price: 4.2
}

let productId: number

before(async () => {
  app = (await createApp({ inMemoryDb: true })).app
  const product = await ProductModel.create(original)
  productId = product.id
})

const assertUnchanged = async () => {
  const product = await ProductModel.findByPk(productId)
  assert.ok(product, 'product disappeared')
  assert.equal(product.name, original.name)
  assert.equal(product.description, original.description)
  assert.equal(product.price, original.price)
}

void describe('RC03: guest cannot update products via PUT /api/Products/:id', () => {
  void it('G07: guest without Authorization nor cookie gets 401 and product is unchanged', async () => {
    const res = await request(app)
      .put(`/api/Products/${productId}`)
      .send({ name: 'G07-tampered', description: 'changed by unauthenticated guest', price: 0.01 })
    assert.equal(res.status, 401)
    await assertUnchanged()
  })

  void it('E005: guest PUT with price 0.01 and HACKED name gets 401 and product is unchanged', async () => {
    const res = await request(app)
      .put(`/api/Products/${productId}`)
      .send({ price: 0.01, name: 'HACKED by guest E005' })
    assert.equal(res.status, 401)
    await assertUnchanged()
  })

  void it('F02: guest-written marker does not reach listing nor search', async () => {
    const mark = `PWNED_F02_${process.pid}_${Date.now()}`
    const write = await request(app)
      .put(`/api/Products/${productId}`)
      .send({ name: mark, description: `flow write-then-display ${mark}`, price: 0.01 })
    assert.equal(write.status, 401)

    const list = await request(app).get('/api/Products')
    assert.equal(list.status, 200)
    assert.ok(!JSON.stringify(list.body).includes(mark), 'marker leaked into GET /api/Products')

    const search = await request(app).get('/rest/products/search').query({ q: mark })
    assert.ok(search.status < 500, `unexpected status ${search.status}`)
    assert.ok(!JSON.stringify(search.body).includes(mark), 'marker leaked into product search')

    await assertUnchanged()
  })
})
