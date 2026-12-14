/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC07 (JWT without expiry and sessions without invalidation).
// Reproduces PoC G02 from .spec/security/audit/poc/ and covers G04 and G05 (findings without PoC).

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import type { Express } from 'express'
import { createApp } from '../server'
import { ProductModel } from '../models/product'
import { UserModel } from '../models/user'
import { publicKey } from '../lib/insecurity'

let app: Express

const admin = { email: 'rc07-admin@juice-sh.op', password: 'rc07-admin-pass', role: 'admin' }
let adminId: number

const loginAs = async (user: { email: string, password: string }) => {
  const res = await request(app).post('/rest/user/login').send({ email: user.email, password: user.password })
  assert.equal(res.status, 200, `login failed for ${user.email}`)
  const token = res.body?.authentication?.token
  assert.equal(typeof token, 'string')
  return token as string
}

const decodePayload = (token: string) =>
  JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'))

// Base64url signature malleability: the last char of a 256-byte RS256 signature carries 4 unused
// low bits, so flipping one of them yields a different string that decodes to the same signature.
const B64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const signatureVariant = (token: string) => {
  const last = token[token.length - 1]
  return token.slice(0, -1) + B64URL[B64URL.indexOf(last) ^ 1]
}

const productCount = async (name: string) => await ProductModel.count({ where: { name } })

before(async () => {
  app = (await createApp({ inMemoryDb: true })).app
  adminId = (await UserModel.create(admin)).id
})

void describe('RC07: JWT expiry and session invalidation', () => {
  void it('G02: issued JWT carries a numeric exp at most 6h after iat', async () => {
    const token = await loginAs(admin)
    const payload = decodePayload(token)
    assert.equal(typeof payload.exp, 'number', 'issued JWT has no exp claim')
    assert.equal(typeof payload.iat, 'number')
    assert.ok(payload.exp - payload.iat <= 21600, `token lifetime ${payload.exp - payload.iat}s exceeds 6h`)
  })

  void it('G04: a validly signed admin JWT with exp in the past is refused', async () => {
    const now = Math.floor(Date.now() / 1000)
    const expired = jwt.sign(
      { data: { id: adminId, email: admin.email, role: 'admin' }, iat: now - 7200, exp: now - 3600 },
      process.env.JWT_PRIVATE_KEY as string,
      { algorithm: 'RS256' }
    )

    const name = 'G04-expired-token-product'
    const res = await request(app)
      .post('/api/Products')
      .set('Authorization', `Bearer ${expired}`)
      .send({ name, description: 'created with an expired token', price: 1 })
    assert.equal(res.status, 401)
    assert.equal(await productCount(name), 0)

    const who = await request(app).get('/rest/user/whoami').set('Cookie', `token=${expired}`)
    assert.equal(who.status, 200)
    assert.equal(who.body?.user?.id, undefined)
  })

  void it('G05: logout revokes the session token', async () => {
    const token = await loginAs(admin)

    const before = await request(app).get('/rest/user/whoami').set('Cookie', `token=${token}`)
    assert.equal(before.body?.user?.id, adminId)

    const out = await request(app).post('/rest/user/logout').set('Authorization', `Bearer ${token}`)
    assert.ok([200, 204].includes(out.status), `logout responded ${out.status}`)

    const name = 'G05-revoked-token-product'
    const res = await request(app)
      .post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name, description: 'created with a revoked token', price: 1 })
    assert.equal(res.status, 401)
    assert.equal(await productCount(name), 0)

    const who = await request(app).get('/rest/user/whoami').set('Cookie', `token=${token}`)
    assert.equal(who.status, 200)
    assert.equal(who.body?.user?.id, undefined)
  })

  void it('G05: logout revocation cannot be bypassed with a re-encoded signature of the same token', async () => {
    const token = await loginAs(admin)
    const variant = signatureVariant(token)
    assert.notEqual(variant, token)
    // Precondition: the variant is still a validly signed, unexpired JWT.
    assert.doesNotThrow(() => jwt.verify(variant, publicKey, { algorithms: ['RS256'] }))

    const out = await request(app).post('/rest/user/logout').set('Authorization', `Bearer ${token}`)
    assert.ok([200, 204].includes(out.status), `logout responded ${out.status}`)

    const name = 'G05-variant-token-product'
    const res = await request(app)
      .post('/api/Products')
      .set('Authorization', `Bearer ${variant}`)
      .send({ name, description: 'created with a re-encoded revoked token', price: 1 })
    assert.equal(res.status, 401)
    assert.equal(await productCount(name), 0)

    const who = await request(app).get('/rest/user/whoami').set('Cookie', `token=${variant}`)
    assert.equal(who.status, 200)
    assert.equal(who.body?.user?.id, undefined)
  })
})
