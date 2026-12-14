/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC04 (no role check on admin-only product write routes).
// Reproduces PoCs G08, E004 and F01 from .spec/security/audit/poc/.

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../server'
import { ProductModel } from '../models/product'
import { UserModel } from '../models/user'

let app: Express

const customer = { email: 'rc04-customer@juice-sh.op', password: 'rc04-customer-pass', role: 'customer' }
const admin = { email: 'rc04-admin@juice-sh.op', password: 'rc04-admin-pass', role: 'admin' }

const original = {
  name: 'RC04 Regression Apple Juice',
  description: 'Product created by the RC04 regression test',
  price: 3.3
}

let productId: number

const loginAs = async (user: { email: string, password: string }) => {
  const res = await request(app).post('/rest/user/login').send({ email: user.email, password: user.password })
  assert.equal(res.status, 200, `login failed for ${user.email}`)
  const token = res.body?.authentication?.token
  assert.equal(typeof token, 'string')
  return token as string
}

const productCount = async (name: string) => await ProductModel.count({ where: { name } })

before(async () => {
  app = (await createApp({ inMemoryDb: true })).app
  await UserModel.create(customer)
  await UserModel.create(admin)
  const product = await ProductModel.create(original)
  productId = product.id
})

void describe('RC04: product write routes require the admin role', () => {
  void it('G08/E004: customer Bearer token cannot create a product (403, nothing persisted)', async () => {
    const token = await loginAs(customer)
    const name = 'G08-by-customer'
    const res = await request(app)
      .post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name, description: 'non-admin created product', price: 9.99 })
    assert.equal(res.status, 403)
    assert.equal(await productCount(name), 0)
  })

  void it('F01: customer session confirmed by whoami cannot create a product (403, nothing persisted)', async () => {
    const token = await loginAs(customer)
    const who = await request(app).get('/rest/user/whoami').set('Cookie', `token=${token}`)
    assert.equal(who.status, 200)
    assert.equal(who.body?.user?.role, 'customer')

    const name = 'poc-f01'
    const res = await request(app)
      .post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name, description: 'criado por sessao nao-admin', price: 1 })
    assert.equal(res.status, 403)
    assert.equal(await productCount(name), 0)
  })

  void it('customer cannot update a product via PUT /api/Products/:id (403, product unchanged)', async () => {
    const token = await loginAs(customer)
    const res = await request(app)
      .put(`/api/Products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'RC04-tampered', description: 'changed by customer', price: 0.01 })
    assert.equal(res.status, 403)
    const product = await ProductModel.findByPk(productId)
    assert.ok(product, 'product disappeared')
    assert.equal(product.name, original.name)
    assert.equal(product.description, original.description)
    assert.equal(product.price, original.price)
  })

  void it('admin can create a product (201)', async () => {
    const token = await loginAs(admin)
    const name = 'RC04 admin-created product'
    const res = await request(app)
      .post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name, description: 'created by admin', price: 5 })
    assert.equal(res.status, 201)
    assert.equal(await productCount(name), 1)
  })
})
