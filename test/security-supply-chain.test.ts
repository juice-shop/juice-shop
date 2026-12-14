/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC13 (build and dependencies without reproducibility or continuous audit).
// Covers G15 and G16 (findings without PoC): the lockfile must pin every package by integrity hash
// and source URL, the JWT libraries must accept patch updates, the Docker base image must be pinned
// by digest and a CI workflow must install with `npm ci` and run `npm audit`.

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = join(__dirname, '..')
const readText = (file: string) => readFileSync(join(root, file), 'utf8')

interface LockEntry { integrity?: string, resolved?: string, link?: boolean }

describe('RC13 — supply chain (G15, G16)', () => {
  it('G15: every non-root package-lock.json entry has integrity and resolved', () => {
    const lock = JSON.parse(readText('package-lock.json')) as { packages: Record<string, LockEntry> }
    const missing = Object.entries(lock.packages)
      .filter(([name, entry]) => name !== '' && entry.link !== true)
      .filter(([, entry]) => !entry.integrity || !entry.resolved)
      .map(([name]) => name)
    assert.deepEqual(missing, [], `lockfile entries without integrity/resolved: ${missing.slice(0, 10).join(', ')}`)
  })

  it('G15: JWT libraries are not pinned to an exact version', () => {
    const pkg = JSON.parse(readText('package.json')) as { dependencies: Record<string, string> }
    for (const name of ['express-jwt', 'jsonwebtoken', 'jws']) {
      const range = pkg.dependencies[name]
      assert.ok(range, `${name} missing from dependencies`)
      assert.match(range, /^[\^~]/, `${name} pinned to exact version ${range}`)
    }
  })

  it('G16: every Dockerfile FROM line pins the image by sha256 digest', () => {
    const froms = readText('Dockerfile').split('\n').filter((line) => /^\s*FROM\s/i.test(line))
    assert.ok(froms.length > 0, 'Dockerfile has no FROM line')
    for (const line of froms) {
      assert.match(line, /^\s*FROM\s+\S+@sha256:[0-9a-f]{64}(\s|$)/i, `FROM not pinned by digest: ${line}`)
    }
  })

  it('G16: a CI workflow runs npm ci and npm audit', () => {
    const dir = join(root, '.github', 'workflows')
    assert.ok(existsSync(dir), '.github/workflows/ does not exist')
    const workflows = readdirSync(dir).filter((file) => /\.ya?ml$/.test(file))
    const auditing = workflows.filter((file) => {
      const content = readFileSync(join(dir, file), 'utf8')
      return content.includes('npm ci') && content.includes('npm audit')
    })
    assert.ok(auditing.length > 0, 'no workflow in .github/workflows/ runs both npm ci and npm audit')
  })
})
