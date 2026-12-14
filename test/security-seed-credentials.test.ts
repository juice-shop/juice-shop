/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC06 (fixed seed credentials recreated on every boot).
// Reproduces PoC G13 from .spec/security/audit/poc/: a guest logs in with the literal seed admin
// credentials from data/datacreator.ts. Without an explicit seed opt-in they must not exist.

import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import request from 'supertest'
import { createApp } from '../server'
import { users } from '../data/datacreator'
import { UserModel } from '../models/user'

const seedAdmin = users.find((user) => user.role === 'admin')
assert.ok(seedAdmin, 'data/datacreator.ts has no seed admin')

const savedEnv = {
  SEED_DEMO_DATA: process.env.SEED_DEMO_DATA,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD
}

const restoreEnv = () => {
  for (const [key, value] of Object.entries(savedEnv)) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
}

before(() => {
  delete process.env.SEED_DEMO_DATA
  delete process.env.ADMIN_EMAIL
  delete process.env.ADMIN_PASSWORD
})

after(restoreEnv)

void describe('RC06: seed credentials only exist by explicit opt-in', () => {
  void it('G13: without SEED_DEMO_DATA the seed admin credentials do not authenticate', async () => {
    const { app } = await createApp({ inMemoryDb: true })
    const res = await request(app).post('/rest/user/login').send({ email: seedAdmin.email, password: seedAdmin.password })
    assert.equal(res.status, 401)
    assert.equal(res.body?.authentication?.token, undefined)
    assert.equal(await UserModel.count({ where: { email: seedAdmin.email } }), 0)
  })

  void it('without ADMIN_EMAIL and ADMIN_PASSWORD no admin is created', async () => {
    await createApp({ inMemoryDb: true })
    assert.equal(await UserModel.count({ where: { role: 'admin' } }), 0)
  })

  void it('ADMIN_EMAIL and ADMIN_PASSWORD provision a single admin that can log in', async () => {
    const email = `rc06-admin-${randomBytes(6).toString('hex')}@sandbox.test`
    const password = randomBytes(24).toString('base64url')
    process.env.ADMIN_EMAIL = email
    process.env.ADMIN_PASSWORD = password
    try {
      const { app } = await createApp({ inMemoryDb: true })
      const admins = await UserModel.findAll({ where: { role: 'admin' } })
      assert.equal(admins.length, 1)
      assert.equal(admins[0].email, email)
      assert.equal(await UserModel.count({ where: { email: seedAdmin.email } }), 0)

      const res = await request(app).post('/rest/user/login').send({ email, password })
      assert.equal(res.status, 200)
      assert.equal(typeof res.body.authentication.token, 'string')
    } finally {
      delete process.env.ADMIN_EMAIL
      delete process.env.ADMIN_PASSWORD
    }
  })
})
