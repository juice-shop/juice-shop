/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'

import colors from '../../lib/colors'

void describe('colors', () => {
  let originalForceColor: string | undefined
  let originalNoColor: string | undefined

  before(() => {
    originalForceColor = process.env.FORCE_COLOR
    originalNoColor = process.env.NO_COLOR
    delete process.env.NO_COLOR
    process.env.FORCE_COLOR = '1'
  })

  after(() => {
    originalForceColor === undefined ? delete process.env.FORCE_COLOR : process.env.FORCE_COLOR = originalForceColor
    if (originalNoColor !== undefined) process.env.NO_COLOR = originalNoColor
  })

  void it('should render bold text', () => {
    assert.equal(colors.bold('Juice'), '\u001b[1mJuice\u001b[22m')
  })

  void it('should render italic text', () => {
    assert.equal(colors.italic('Juice'), '\u001b[3mJuice\u001b[23m')
  })

  void it('should render red text', () => {
    assert.equal(colors.red('Juice'), '\u001b[31mJuice\u001b[39m')
  })

  void it('should render green text', () => {
    assert.equal(colors.green('Juice'), '\u001b[32mJuice\u001b[39m')
  })

  void it('should render yellow text', () => {
    assert.equal(colors.yellow('Juice'), '\u001b[33mJuice\u001b[39m')
  })

  void it('should render cyan text', () => {
    assert.equal(colors.cyan('Juice'), '\u001b[36mJuice\u001b[39m')
  })

  void it('should render grey text', () => {
    assert.equal(colors.grey('Juice'), '\u001b[90mJuice\u001b[39m')
  })

  void it('should convert non-string input to text before styling', () => {
    assert.equal(colors.green(42), '\u001b[32m42\u001b[39m')
  })
})
