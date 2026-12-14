/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC10 (session cookie without HttpOnly, Secure and SameSite).
// Reproduces PoC G10 from .spec/security/audit/poc/ and covers G11 (finding without PoC).

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../server'
import { UserModel } from '../models/user'
import { authorize } from '../lib/insecurity'

let app: Express

const customer = { email: 'rc10-customer@juice-sh.op', password: 'rc10-customer-pass', role: 'customer' }
let customerId: number

const setCookieHeaders = (res: request.Response): string[] => {
  const raw = res.headers['set-cookie'] as unknown
  if (raw === undefined) return []
  return Array.isArray(raw) ? raw as string[] : [String(raw)]
}

const tokenCookies = (res: request.Response) => setCookieHeaders(res).filter(c => /^token=/i.test(c))

const attributes = (cookie: string) => cookie.split(';').slice(1).map(a => a.trim().toLowerCase())

const assertSecureSessionCookie = (cookie: string) => {
  const attrs = attributes(cookie)
  assert.ok(attrs.includes('httponly'), `token cookie without HttpOnly: ${cookie}`)
  assert.ok(attrs.includes('secure'), `token cookie without Secure: ${cookie}`)
  assert.ok(attrs.includes('samesite=strict'), `token cookie without SameSite=Strict: ${cookie}`)
}

// A per-call nonce keeps each token unique, so it is never already cached and always triggers res.cookie.
const freshToken = () => authorize({ data: { id: customerId, email: customer.email, role: customer.role }, nonce: randomUUID() })

before(async () => {
  app = (await createApp({ inMemoryDb: true })).app
  customerId = (await UserModel.create(customer)).id
})

void describe('RC10: session cookie security attributes', () => {
  void it('G10: Set-Cookie token from updateAuthenticatedUsers carries HttpOnly, Secure and SameSite=Strict', async () => {
    const token = freshToken()

    const res = await request(app).get('/api/Products').set('Authorization', `Bearer ${token}`)
    assert.equal(res.status, 200)

    const cookies = tokenCookies(res)
    assert.equal(cookies.length, 1, 'updateAuthenticatedUsers did not emit Set-Cookie token')
    assertSecureSessionCookie(cookies[0])
  })

  void it('G11: every Set-Cookie token emitted by the app, including logout cleanup, has SameSite=Strict', async () => {
    const token = freshToken()

    const responses = [
      await request(app).get('/api/Products').set('Authorization', `Bearer ${token}`),
      await request(app).post('/rest/user/logout').set('Authorization', `Bearer ${token}`)
    ]
    const cookies = responses.flatMap(tokenCookies)
    assert.ok(cookies.length >= 2, `expected token cookies from session and logout, got ${cookies.length}`)

    for (const cookie of cookies) {
      assert.ok(attributes(cookie).includes('samesite=strict'), `token cookie without SameSite=Strict: ${cookie}`)
      assertSecureSessionCookie(cookie)
    }
  })
})
