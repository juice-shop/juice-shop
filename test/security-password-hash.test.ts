/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC08 (passwords stored as unsalted MD5).
// Reproduces PoC G20 from .spec/security/audit/poc/: reads the stored `password` column from `Users`
// and compares it with md5(plaintext) computed offline.

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import request from 'supertest'
import type { Express } from 'express'
import { QueryTypes, type Sequelize } from 'sequelize'
import { createApp } from '../server'
import { UserModel } from '../models/user'

let app: Express
let sequelize: Sequelize

const md5 = (data: string) => crypto.createHash('md5').update(data).digest('hex')
const randomPassword = () => crypto.randomBytes(12).toString('base64url')
const MD5_FORMAT = /^[0-9a-f]{32}$/

const storedPassword = async (email: string): Promise<string> => {
  const rows = await sequelize.query<{ password: string }>(
    'SELECT password FROM Users WHERE email = :email AND deletedAt IS NULL',
    { replacements: { email }, type: QueryTypes.SELECT }
  )
  assert.equal(rows.length, 1, `no Users row for ${email}`)
  return rows[0].password
}

const login = (email: string, password: string) =>
  request(app).post('/rest/user/login').send({ email, password })

before(async () => {
  const created = await createApp({ inMemoryDb: true })
  app = created.app
  sequelize = created.sequelize
})

void describe('RC08: password storage', () => {
  void it('G20: stored password is not unsalted md5(plaintext)', async () => {
    const email = 'rc08-customer@juice-sh.op'
    const password = randomPassword()
    await UserModel.create({ email, password })

    const stored = await storedPassword(email)
    assert.notEqual(stored, md5(password), 'stored password equals unsalted md5(plaintext)')
    assert.doesNotMatch(stored, MD5_FORMAT)
  })

  void it('two users with the same password get different stored values (per-user salt)', async () => {
    const password = randomPassword()
    await UserModel.create({ email: 'rc08-same-a@juice-sh.op', password })
    await UserModel.create({ email: 'rc08-same-b@juice-sh.op', password })

    const a = await storedPassword('rc08-same-a@juice-sh.op')
    const b = await storedPassword('rc08-same-b@juice-sh.op')
    assert.notEqual(a, b)
  })

  void it('login accepts the correct password and refuses a wrong one', async () => {
    const email = 'rc08-login@juice-sh.op'
    const password = randomPassword()
    await UserModel.create({ email, password })

    const ok = await login(email, password)
    assert.equal(ok.status, 200)
    assert.equal(typeof ok.body?.authentication?.token, 'string')

    const wrong = await login(email, `${password}-wrong`)
    assert.equal(wrong.status, 401)
  })

  void it('legacy md5 password still logs in and is rehashed on login', async () => {
    const email = 'rc08-legacy@juice-sh.op'
    const password = randomPassword()
    await UserModel.create({ email, password: randomPassword() })
    // Write the legacy value directly, bypassing the model setter.
    await sequelize.query('UPDATE Users SET password = :password WHERE email = :email', {
      replacements: { password: md5(password), email }
    })
    assert.equal(await storedPassword(email), md5(password))

    const res = await login(email, password)
    assert.equal(res.status, 200)

    const stored = await storedPassword(email)
    assert.notEqual(stored, md5(password))
    assert.doesNotMatch(stored, MD5_FORMAT)

    const again = await login(email, password)
    assert.equal(again.status, 200)
  })
})
