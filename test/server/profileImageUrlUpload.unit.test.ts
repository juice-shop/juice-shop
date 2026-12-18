/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { describe, it, beforeEach, afterEach, mock } from 'node:test'
import assert from 'node:assert/strict'

import { profileImageUrlUpload } from '../../routes/profileImageUrlUpload'
import * as security from '../../lib/insecurity'
import { UserModel } from '../../models/user'

void describe('profileImageUrlUpload', () => {
  let req: any
  let res: any
  let next: any

  beforeEach(() => {
    req = {
      body: {},
      cookies: { token: 'test-token' },
      app: { locals: {} },
      socket: { remoteAddress: '127.0.0.1' }
    }
    res = {
      location: mock.fn(),
      redirect: mock.fn()
    }
    next = mock.fn()
  })

  afterEach(() => {
    mock.restoreAll()
  })

  void it('should redirect to /profile when imageUrl is undefined', async () => {
    await profileImageUrlUpload()(req, res, next)

    assert.equal(next.mock.calls.length, 0)
    assert.equal(res.location.mock.calls.length, 1)
    assert.equal(res.location.mock.calls[0].arguments[0], process.env.BASE_PATH + '/profile')
    assert.equal(res.redirect.mock.calls.length, 1)
    assert.equal(res.redirect.mock.calls[0].arguments[0], process.env.BASE_PATH + '/profile')
  })

  void it('should block unauthenticated request via next error', async () => {
    req.body.imageUrl = 'https://example.com/avatar.png'
    mock.method(security.authenticatedUsers, 'get', () => undefined)

    await profileImageUrlUpload()(req, res, next)

    assert.equal(next.mock.calls.length, 1)
    assert.equal(next.mock.calls[0].arguments[0].message, 'Blocked illegal activity by 127.0.0.1')
    assert.equal(res.redirect.mock.calls.length, 0)
  })

  void it('should fall back to imageUrl directly when fetch fails', async () => {
    req.body.imageUrl = 'https://example.com/avatar.png'
    const updateMock = mock.fn(async (_data: unknown) => ({}))
    mock.method(security.authenticatedUsers, 'get', () => ({ data: { id: 1 } }) as any)
    mock.method(globalThis, 'fetch', async () => { throw new Error('Network error') })
    mock.method(UserModel, 'findByPk', async () => ({ update: updateMock }) as any)

    await profileImageUrlUpload()(req, res, next)

    assert.equal(updateMock.mock.calls.length, 1)
    assert.deepEqual(updateMock.mock.calls[0].arguments[0], { profileImage: 'https://example.com/avatar.png' })
    assert.equal(next.mock.calls.length, 0)
    assert.equal(res.redirect.mock.calls.length, 1)
  })

  void it('should fall back to imageUrl directly when fetch returns non-OK response', async () => {
    req.body.imageUrl = 'https://example.com/missing.png'
    const updateMock = mock.fn(async (_data: unknown) => ({}))
    mock.method(security.authenticatedUsers, 'get', () => ({ data: { id: 1 } }) as any)
    mock.method(globalThis, 'fetch', async () => ({ ok: false, body: null }) as unknown as globalThis.Response)
    mock.method(UserModel, 'findByPk', async () => ({ update: updateMock }) as any)

    await profileImageUrlUpload()(req, res, next)

    assert.equal(updateMock.mock.calls.length, 1)
    assert.deepEqual(updateMock.mock.calls[0].arguments[0], { profileImage: 'https://example.com/missing.png' })
    assert.equal(next.mock.calls.length, 0)
    assert.equal(res.redirect.mock.calls.length, 1)
  })

  void it('should set abused_ssrf_bug when imageUrl targets solve/challenges/server-side', async () => {
    req.body.imageUrl = 'http://localhost:3000/solve/challenges/server-side'
    const updateMock = mock.fn(async (_data: unknown) => ({}))
    mock.method(security.authenticatedUsers, 'get', () => ({ data: { id: 1 } }) as any)
    mock.method(globalThis, 'fetch', async () => { throw new Error('Network error') })
    mock.method(UserModel, 'findByPk', async () => ({ update: updateMock }) as any)

    await profileImageUrlUpload()(req, res, next)

    assert.equal(req.app.locals.abused_ssrf_bug, true)
    assert.equal(res.redirect.mock.calls.length, 1)
  })

  void it('should pass database error to next when fallback update fails', async () => {
    req.body.imageUrl = 'https://example.com/avatar.png'
    const dbError = new Error('DB connection failed')
    mock.method(security.authenticatedUsers, 'get', () => ({ data: { id: 1 } }) as any)
    mock.method(globalThis, 'fetch', async () => { throw new Error('Network error') })
    mock.method(UserModel, 'findByPk', async () => { throw dbError })

    await profileImageUrlUpload()(req, res, next)

    assert.equal(next.mock.calls.length, 1)
    assert.equal(next.mock.calls[0].arguments[0], dbError)
    assert.equal(res.redirect.mock.calls.length, 0)
  })
})
