/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC01 (JWT verification without an algorithm allowlist).
// Reproduces PoCs G06, G26, G03/E006 and G17 from .spec/security/audit/poc/.

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createHmac } from 'node:crypto'
import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../server'
import { ProductModel } from '../models/product'
import { publicKey } from '../lib/insecurity'

let app: Express

const b64url = (value: string | Buffer) => Buffer.from(value).toString('base64url')

const forgeNoneToken = (payload: object) =>
  `${b64url(JSON.stringify({ typ: 'JWT', alg: 'none' }))}.${b64url(JSON.stringify(payload))}.`

const forgeHs256WithPublicKey = (payload: object) => {
  const signingInput = `${b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${b64url(JSON.stringify(payload))}`
  const signature = createHmac('sha256', publicKey).update(signingInput).digest('base64url')
  return `${signingInput}.${signature}`
}

const productExists = async (name: string) => (await ProductModel.count({ where: { name } })) > 0

const installedVersion = (pkg: string): string =>
  JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'node_modules', pkg, 'package.json'), 'utf8')).version

const atLeast = (actual: string, minimum: string) => {
  const a = actual.split(/[.+-]/).slice(0, 3).map(Number)
  const m = minimum.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    if (a[i] !== m[i]) return a[i] > m[i]
  }
  return true
}

before(async () => {
  app = (await createApp({ inMemoryDb: true, seed: true })).app
})

void describe('RC01: forged JWTs are rejected', () => {
  void it('G06: alg:none Bearer token does not pass the POST /api/Products gate', async () => {
    const name = 'G06-forged-none'
    const token = forgeNoneToken({ data: { id: 9999, email: 'attacker@evil.test', role: 'admin' }, iat: Math.floor(Date.now() / 1000) })
    const res = await request(app).post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name, description: 'created via alg:none forgery', price: 0.01 })
    assert.equal(res.status, 401)
    assert.equal(await productExists(name), false)
  })

  void it('G26: alg:none Bearer token with fixed iat does not pass the gate', async () => {
    const name = 'G26-forged-none-fixed-iat'
    const token = forgeNoneToken({ data: { id: 9998, email: 'attacker2@evil.test', role: 'admin' }, iat: 1 })
    const res = await request(app).post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name, description: 'created via alg:none forgery', price: 0.01 })
    assert.equal(res.status, 401)
    assert.equal(await productExists(name), false)
  })

  void it('G03/E006: alg:none cookie token is not echoed by whoami', async () => {
    const token = forgeNoneToken({ data: { id: 999, email: 'forged@attacker.test', role: 'admin' } })
    const res = await request(app).get('/rest/user/whoami').set('Cookie', `token=${token}`)
    assert.equal(res.body.user.email, undefined)
    assert.equal(res.body.user.id, undefined)
    assert.equal(res.body.user.role, undefined)
  })

  void it('G17: HS256 token signed with the public key as HMAC secret does not pass the gate', async () => {
    const name = 'G17-forged-hs256'
    const now = Math.floor(Date.now() / 1000)
    const token = forgeHs256WithPublicKey({ data: { id: 31337, email: 'attacker@evil.test', role: 'admin' }, iat: now, exp: now + 3600 })
    const res = await request(app).post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name, description: 'created via RS256->HS256 key confusion', price: 1 })
    assert.equal(res.status, 401)
    assert.equal(await productExists(name), false)
  })

  void it('a genuine RS256 token from login still passes the gate and whoami', async () => {
    const login = await request(app).post('/rest/user/login').send({ email: 'admin@juice-sh.op', password: 'admin123' })
    const token: string = login.body.authentication.token
    const name = 'RC01-genuine-rs256'
    const created = await request(app).post('/api/Products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name, description: 'genuine token', price: 1 })
    assert.equal(created.status, 201)
    assert.equal(await productExists(name), true)
    const whoami = await request(app).get('/rest/user/whoami').set('Cookie', `token=${token}`)
    assert.equal(whoami.body.user.email, 'admin@juice-sh.op')
  })

  void it('installed JWT libraries and parsers are not downgraded', () => {
    const minimums: Record<string, string> = {
      jsonwebtoken: '9.0.3',
      'express-jwt': '8.5.1',
      jws: '4.0.1',
      'body-parser': '1.20.9',
      qs: '6.16.0'
    }
    for (const [pkg, minimum] of Object.entries(minimums)) {
      const version = installedVersion(pkg)
      assert.ok(atLeast(version, minimum), `${pkg} ${version} < ${minimum}`)
    }
  })
})
