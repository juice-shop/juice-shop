/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC14 (no security event logging; raw Sequelize errors dumped to the log).
// Covers findings G35 and G34 from .spec/security/audit/findings/phase-12.md (no PoC).

import { describe, it, before, afterEach, mock } from 'node:test'
import assert from 'node:assert/strict'
import { inspect } from 'node:util'
import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../server'
import { ProductModel } from '../models/product'
import { UserModel } from '../models/user'

let app: Express

const customer = { email: 'rc14-customer@juice-sh.op', password: 'rc14-customer-pass', role: 'customer' }
const admin = { email: 'rc14-admin@juice-sh.op', password: 'rc14-admin-pass', role: 'admin' }
const wrongPassword = 'rc14-WRONG-password-xyz'

let customerId: number
let customerHash: string
let adminId: number

const ISO_8601 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/

const lineOf = (args: unknown[]) => args.map(a => typeof a === 'string' ? a : inspect(a, { depth: 5 })).join(' ')

// Non-string arguments are rendered as console would print them (util.inspect), so an Error
// object passed whole exposes its `sql` and `parameters` to the assertions.
// Replaces console.log with a silent spy and returns every line written through it.
const captureLog = () => {
  const spy = mock.method(console, 'log', () => {})
  return () => spy.mock.calls.map(call => lineOf(call.arguments))
}

const captureError = () => {
  const spy = mock.method(console, 'error', () => {})
  return () => spy.mock.calls.map(call => lineOf(call.arguments))
}

const events = (lines: string[]) => lines.flatMap(line => {
  try {
    const parsed = JSON.parse(line)
    return typeof parsed === 'object' && parsed !== null ? [parsed as Record<string, unknown>] : []
  } catch {
    return []
  }
})

const findEvent = (lines: string[], event: string) => events(lines).find(e => e.event === event)

const loginAs = async (user: { email: string, password: string }) => {
  const res = await request(app).post('/rest/user/login').send({ email: user.email, password: user.password })
  assert.equal(res.status, 200, `login failed for ${user.email}`)
  return res.body.authentication.token as string
}

before(async () => {
  app = (await createApp({ inMemoryDb: true })).app
  const c = await UserModel.create(customer)
  customerId = c.id
  customerHash = c.password
  const a = await UserModel.create(admin)
  adminId = a.id
})

afterEach(() => {
  mock.restoreAll()
})

void describe('RC14/G35: security events are logged with timestamp and actor, never password nor hash', () => {
  void it('failed login logs login.failure with ISO timestamp and e-mail, without password or hash', async () => {
    const lines = captureLog()
    const res = await request(app).post('/rest/user/login').send({ email: customer.email, password: wrongPassword })
    assert.equal(res.status, 401)

    const all = lines()
    const entry = findEvent(all, 'login.failure')
    assert.ok(entry, `no login.failure event in: ${JSON.stringify(all)}`)
    assert.equal(typeof entry.timestamp, 'string')
    assert.match(entry.timestamp as string, ISO_8601)
    assert.ok(!Number.isNaN(Date.parse(entry.timestamp as string)))
    assert.equal(entry.email, customer.email)
    for (const line of all) {
      assert.ok(!line.includes(wrongPassword), `submitted password leaked into log: ${line}`)
      assert.ok(!line.includes(customerHash), `stored hash leaked into log: ${line}`)
    }
  })

  void it('successful login logs login.success with the user id, without password or hash', async () => {
    const lines = captureLog()
    await loginAs(customer)

    const all = lines()
    const entry = findEvent(all, 'login.success')
    assert.ok(entry, `no login.success event in: ${JSON.stringify(all)}`)
    assert.match(entry.timestamp as string, ISO_8601)
    assert.equal(entry.id, customerId)
    for (const line of all) {
      assert.ok(!line.includes(customer.password), `submitted password leaked into log: ${line}`)
      assert.ok(!line.includes(customerHash), `stored hash leaked into log: ${line}`)
    }
  })

  void it('admin product create and update log product.create / product.update with actor and product id', async () => {
    const token = await loginAs(admin)
    const lines = captureLog()

    const created = await request(app)
      .post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'RC14 logged product', description: 'created by RC14 test', price: 2 })
    assert.equal(created.status, 201)
    const productId = created.body.data.id
    assert.equal(typeof productId, 'number')

    const updated = await request(app)
      .put(`/api/Products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 3 })
    assert.equal(updated.status, 200)

    const all = lines()
    const createEntry = findEvent(all, 'product.create')
    assert.ok(createEntry, `no product.create event in: ${JSON.stringify(all)}`)
    assert.match(createEntry.timestamp as string, ISO_8601)
    assert.equal(createEntry.actorId, adminId)
    assert.equal(createEntry.productId, productId)

    const updateEntry = findEvent(all, 'product.update')
    assert.ok(updateEntry, `no product.update event in: ${JSON.stringify(all)}`)
    assert.match(updateEntry.timestamp as string, ISO_8601)
    assert.equal(updateEntry.actorId, adminId)
    assert.equal(updateEntry.productId, productId)
  })
})

void describe('RC14/G34: 500 errors are logged without SQL, e-mail or hash', () => {
  void it('GET /api/Products failing with a Sequelize-like error logs no sql, e-mail nor hash', async () => {
    const leakedEmail = 'rc14-victim@juice-sh.op'
    const leakedHash = '0192023a7bbd73250516f069df18b500'
    const sql = `SELECT * FROM Users WHERE email = '${leakedEmail}' AND password = '${leakedHash}'`
    const dbError = Object.assign(new Error('SQLITE_ERROR: near "x": syntax error'), {
      name: 'SequelizeDatabaseError',
      sql,
      parameters: { email: leakedEmail, password: leakedHash }
    })

    const errLines = captureError()
    const logLines = captureLog()
    mock.method(ProductModel, 'findAll', async () => { throw dbError })

    const res = await request(app).get('/api/Products')
    assert.equal(res.status, 500)

    const all = [...errLines(), ...logLines()]
    assert.ok(errLines().length > 0, 'the 500 was not logged at all')
    for (const line of all) {
      assert.ok(!line.includes(sql), `sql leaked into log: ${line}`)
      assert.ok(!line.includes(leakedEmail), `e-mail leaked into log: ${line}`)
      assert.ok(!line.includes(leakedHash), `hash leaked into log: ${line}`)
    }
    assert.ok(!JSON.stringify(res.body).includes(leakedHash))
  })
})
