/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { getLanguageList } from '../../routes/languages'

function response () {
  return { status: mock.fn(function (this: any) { return this }), json: mock.fn() }
}

void describe('getLanguageList', () => {
  void it('shares overlapping reads and reloads translations after completion', async (t) => {
    let language = 'Deutsch'
    t.mock.method(fs, 'readFile', async (path: string) => JSON.stringify({ LANGUAGE: path.endsWith('de.json') ? language : 'English' }))
    const scan = t.mock.method(fs, 'readdir', async () => ['de.json', 'en.json'])
    const handler = getLanguageList()
    const request = async () => {
      const res: any = response()
      await handler({} as any, res, assert.fail)
      assert.equal(res.status.mock.calls[0].arguments[0], 200)
      return res.json.mock.calls[0].arguments[0]
    }

    const [first, second] = await Promise.all([request(), request()])
    assert.equal(scan.mock.callCount(), 1)
    assert.deepEqual(first, second)
    assert.equal(first[0].lang, 'Deutsch')

    language = 'Deutsch (DE)'
    const refreshed = await request()
    assert.equal(refreshed[0].lang, language)
    assert.equal(scan.mock.callCount(), 2)
  })

  void it('forwards a shared failure to both callers and retries on the next request', async (t) => {
    const error = new Error('Translations unavailable')
    const read = t.mock.method(fs, 'readFile', async () => '{}')
    read.mock.mockImplementationOnce(async () => { throw error })
    t.mock.method(fs, 'readdir', async () => [])
    const handler = getLanguageList()
    const next = mock.fn()
    const request = async () => await handler({} as any, response() as any, next)

    await Promise.all([request(), request()])
    assert.deepEqual(next.mock.calls.map(call => call.arguments), [[error], [error]])
    assert.equal(read.mock.callCount(), 1)

    const res = response()
    await handler({} as any, res as any, next)
    assert.equal(res.json.mock.callCount(), 1)
    assert.equal(next.mock.callCount(), 2)
  })
})
