/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC09 (login without rate limit or lockout).
// Reproduces PoC G33 from .spec/security/audit/poc/: a guest sends 25 consecutive
// `POST /rest/user/login` with a real customer's e-mail and distinct wrong passwords.

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import request from 'supertest'
import express, { type Express } from 'express'
import { createApp } from '../server'
import { UserModel } from '../models/user'
import { createLoginThrottle, LOCKOUT_MS, IP_WINDOW_MS, MAX_ATTEMPTS_PER_IP } from '../lib/loginThrottle'

let app: Express

const randomPassword = () => crypto.randomBytes(12).toString('base64url')

const login = (email: string, password: string) =>
  request(app).post('/rest/user/login').send({ email, password })

before(async () => {
  const created = await createApp({ inMemoryDb: true })
  app = created.app
})

void describe('RC09: login rate limit and lockout', () => {
  void it('G33: consecutive wrong passwords are blocked and the account is locked', async () => {
    const victim = { email: 'rc09-victim@juice-sh.op', password: randomPassword() }
    const other = { email: 'rc09-other@juice-sh.op', password: randomPassword() }
    await UserModel.create(victim)
    await UserModel.create(other)

    const N = 25
    const statuses: number[] = []
    for (let i = 1; i <= N; i++) {
      const res = await login(victim.email, `wrong-pw-${i}`)
      statuses.push(res.status)
    }
    assert.deepEqual(statuses.slice(0, 5), [401, 401, 401, 401, 401], `first 5 statuses: ${statuses.join(',')}`)
    assert.deepEqual(statuses.slice(5), new Array(N - 5).fill(429), `statuses after 5: ${statuses.join(',')}`)

    const locked = await login(victim.email, victim.password)
    assert.equal(locked.status, 429)
    assert.equal(locked.body?.authentication?.token, undefined)

    const unaffected = await login(other.email, other.password)
    assert.equal(unaffected.status, 200)
    assert.equal(typeof unaffected.body?.authentication?.token, 'string')
  })
})

// Isolated app wired with a throttle on a fake clock; the handler stands in for the real login.
const throttledApp = (clock: { t: number }, ip?: string) => {
  const throttle = createLoginThrottle(() => clock.t)
  const a = express()
  if (ip !== undefined) a.set('trust proxy', true)
  a.use(express.json())
  a.post('/login', throttle.middleware(), (req, res) => {
    if (req.body.password === 'right') {
      throttle.recordSuccess(req.body.email)
      res.json({ ok: true })
    } else {
      throttle.recordFailure(req.body.email)
      res.status(401).end()
    }
  })
  return a
}

void describe('RC09: loginThrottle', () => {
  void it('lock is per e-mail, case-insensitive, and expires after 15 minutes', async () => {
    const clock = { t: 0 }
    const a = throttledApp(clock)
    for (let i = 0; i < 5; i++) {
      assert.equal((await request(a).post('/login').send({ email: 'User@X', password: 'bad' })).status, 401)
    }
    assert.equal((await request(a).post('/login').send({ email: 'user@x', password: 'right' })).status, 429)
    clock.t += LOCKOUT_MS - 1
    assert.equal((await request(a).post('/login').send({ email: 'USER@X', password: 'right' })).status, 429)
    clock.t += 1
    assert.equal((await request(a).post('/login').send({ email: 'user@x', password: 'right' })).status, 200)
  })

  void it('successful login resets the failure counter', async () => {
    const a = throttledApp({ t: 0 })
    for (let i = 0; i < 4; i++) await request(a).post('/login').send({ email: 'u@x', password: 'bad' })
    assert.equal((await request(a).post('/login').send({ email: 'u@x', password: 'right' })).status, 200)
    for (let i = 0; i < 4; i++) {
      assert.equal((await request(a).post('/login').send({ email: 'u@x', password: 'bad' })).status, 401)
    }
    assert.equal((await request(a).post('/login').send({ email: 'u@x', password: 'right' })).status, 200)
  })

  void it('more than 100 attempts from one IP within 15 minutes get 429', async () => {
    const clock = { t: 0 }
    const a = throttledApp(clock, 'proxy')
    const from = (ip: string, i: number) =>
      request(a).post('/login').set('X-Forwarded-For', ip).send({ email: `u${i}@x`, password: 'right' })
    for (let i = 0; i < MAX_ATTEMPTS_PER_IP; i++) assert.equal((await from('10.0.0.1', i)).status, 200)
    assert.equal((await from('10.0.0.1', 1000)).status, 429)
    assert.equal((await from('10.0.0.2', 1001)).status, 200)
    clock.t += IP_WINDOW_MS
    assert.equal((await from('10.0.0.1', 1002)).status, 200)
  })
})
