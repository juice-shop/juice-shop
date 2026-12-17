/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import colors from '../../lib/colors'

void describe('colors', () => {
  const formatters = ['bold', 'italic', 'red', 'green', 'yellow', 'cyan', 'grey'] as const

  void it('should expose a formatter for every supported style', () => {
    for (const name of formatters) {
      assert.equal(typeof colors[name], 'function')
    }
  })

  void it('should return a string that contains the original text', () => {
    for (const name of formatters) {
      const result = colors[name]('juice')
      assert.equal(typeof result, 'string')
      assert.ok(result.includes('juice'))
    }
  })

  void it('should coerce non-string input via String()', () => {
    assert.ok(colors.red(42).includes('42'))
    assert.ok(colors.green(true).includes('true'))
    assert.ok(colors.cyan(null).includes('null'))
    assert.ok(colors.yellow(undefined).includes('undefined'))
  })
})