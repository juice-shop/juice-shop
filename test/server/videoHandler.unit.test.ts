/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { EventEmitter } from 'node:events'
import { getVideo, parseRangeHeader } from '../../routes/videoHandler'

void describe('videoHandler', () => {
  void describe('parseRangeHeader', () => {
    void it('parses valid explicit byte ranges', () => {
      assert.deepEqual(parseRangeHeader('bytes=0-9', 100), { start: 0, end: 9 })
      assert.deepEqual(parseRangeHeader('bytes=10-50', 100), { start: 10, end: 50 })
    })

    void it('parses open-ended byte ranges', () => {
      assert.deepEqual(parseRangeHeader('bytes=10-', 100), { start: 10, end: 99 })
    })

    void it('clamps end byte when it exceeds file size', () => {
      assert.deepEqual(parseRangeHeader('bytes=50-500', 100), { start: 50, end: 99 })
    })

    void it('parses suffix byte ranges', () => {
      assert.deepEqual(parseRangeHeader('bytes=-20', 100), { start: 80, end: 99 })
      assert.deepEqual(parseRangeHeader('bytes=-200', 100), { start: 0, end: 99 })
    })

    void it('returns null for malformed or unsatisfiable ranges', () => {
      assert.equal(parseRangeHeader('bytes=abc-def', 100), null)
      assert.equal(parseRangeHeader('bytes=100-', 100), null)
      assert.equal(parseRangeHeader('bytes=50-10', 100), null)
      assert.equal(parseRangeHeader('bytes=-', 100), null)
      assert.equal(parseRangeHeader('bytes=-0', 100), null)
      assert.equal(parseRangeHeader('items=0-10', 100), null)
      assert.equal(parseRangeHeader('bytes=0-5,10-15', 100), null)
      assert.equal(parseRangeHeader('bytes=0-10', 0), null)
    })
  })

  void describe('getVideo', () => {
    void it('responds with 416 for invalid Range header', () => {
      mock.method(fs, 'statSync', () => ({ size: 100 }))
      const req: any = { headers: { range: 'bytes=abc-def' } }
      const res: any = {
        writeHead: mock.fn(),
        end: mock.fn()
      }

      getVideo()(req, res)

      assert.equal(res.writeHead.mock.calls[0].arguments[0], 416)
      assert.deepEqual(res.writeHead.mock.calls[0].arguments[1], { 'Content-Range': 'bytes */100' })
      assert.equal(res.end.mock.calls.length, 1)
      mock.restoreAll()
    })

    void it('responds with 416 for out-of-bounds Range header', () => {
      mock.method(fs, 'statSync', () => ({ size: 100 }))
      const req: any = { headers: { range: 'bytes=200-300' } }
      const res: any = {
        writeHead: mock.fn(),
        end: mock.fn()
      }

      getVideo()(req, res)

      assert.equal(res.writeHead.mock.calls[0].arguments[0], 416)
      assert.deepEqual(res.writeHead.mock.calls[0].arguments[1], { 'Content-Range': 'bytes */100' })
      assert.equal(res.end.mock.calls.length, 1)
      mock.restoreAll()
    })

    void it('responds with 206 and clamped Content-Range for oversized end byte', () => {
      const fakeStream = Object.assign(new EventEmitter(), { pipe: mock.fn() })
      mock.method(fs, 'statSync', () => ({ size: 100 }))
      const createReadStreamMock = mock.method(fs, 'createReadStream', () => fakeStream as any)
      const req: any = { headers: { range: 'bytes=90-500' } }
      const res: any = {
        writeHead: mock.fn(),
        end: mock.fn()
      }

      getVideo()(req, res)

      assert.deepEqual(createReadStreamMock.mock.calls[0].arguments[1], { start: 90, end: 99 })
      assert.equal(res.writeHead.mock.calls[0].arguments[0], 206)
      assert.equal(res.writeHead.mock.calls[0].arguments[1]['Content-Range'], 'bytes 90-99/100')
      assert.equal(res.writeHead.mock.calls[0].arguments[1]['Content-Length'], 10)
      assert.equal(fakeStream.pipe.mock.calls.length, 1)
      mock.restoreAll()
    })

    void it('handles read stream errors without throwing', () => {
      const fakeStream = Object.assign(new EventEmitter(), { pipe: mock.fn() })
      mock.method(fs, 'statSync', () => ({ size: 100 }))
      mock.method(fs, 'createReadStream', () => fakeStream as any)
      const req: any = { headers: {} }
      const res: any = {
        headersSent: true,
        writeHead: mock.fn(),
        end: mock.fn()
      }

      getVideo()(req, res)
      fakeStream.emit('error', new Error('read failure'))

      assert.equal(res.end.mock.calls.length, 1)
      mock.restoreAll()
    })
  })
})
