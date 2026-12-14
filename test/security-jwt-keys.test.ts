/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// Regression test for RC05 (default JWT keypair embedded in the source, no secret management).
// Reproduces PoC G18 from .spec/security/audit/poc/.

import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createPublicKey, generateKeyPairSync } from 'node:crypto'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../server'
import { ProductModel } from '../models/product'
import { publicKey } from '../lib/insecurity'

const root = path.join(__dirname, '..')

// Same extraction step as G18.sh, widened to the PKCS#8 header.
const PRIVATE_KEY_BLOCK = /-----BEGIN (?:RSA )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA )?PRIVATE KEY-----/

const tsFilesUnder = (dir: string): string[] => {
  const abs = path.join(root, dir)
  if (!fs.existsSync(abs)) return []
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((entry) => {
    const rel = path.join(dir, entry.name)
    if (entry.isDirectory()) return tsFilesUnder(rel)
    return entry.isFile() && entry.name.endsWith('.ts') ? [rel] : []
  })
}

const scannedFiles = () => [
  'lib/insecurity.ts',
  ...['lib', 'routes', 'models', 'data'].flatMap(tsFilesUnder),
  'server.ts'
].filter((file, i, all) => all.indexOf(file) === i)

const spkiPem = (key: string) => createPublicKey(key).export({ type: 'spki', format: 'pem' }).toString()

let app: Express

before(async () => {
  app = (await createApp({ inMemoryDb: true })).app
})

void describe('RC05: JWT signing key is injected by environment, not embedded in the repository', () => {
  void it('G18: no private key block is present in the application source', () => {
    const files = scannedFiles()
    assert.ok(files.includes('lib/insecurity.ts'))
    const offenders = files.filter((file) => PRIVATE_KEY_BLOCK.test(fs.readFileSync(path.join(root, file), 'utf8')))
    assert.deepEqual(offenders, [])
  })

  void it('G18: RS256 admin token signed by a keypair other than the configured one is rejected (401, nothing persisted)', async () => {
    const { privateKey: attackerKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
    const forged = jwt.sign(
      { data: { id: 31337, email: 'attacker@evil.test', role: 'admin' } },
      attackerKey,
      { algorithm: 'RS256', expiresIn: '6h' }
    )
    const name = 'G18-forged-rs256'
    const res = await request(app)
      .post('/api/Products')
      .set('Authorization', `Bearer ${forged}`)
      .send({ name, description: 'signed with a key that is not the configured one', price: 1 })
    assert.equal(res.status, 401)
    assert.equal(await ProductModel.count({ where: { name } }), 0)
  })

  void it('encryptionkeys/jwt.pub is gone and publicKey is derived from JWT_PRIVATE_KEY', () => {
    assert.equal(fs.existsSync(path.join(root, 'encryptionkeys', 'jwt.pub')), false)
    const configured = process.env.JWT_PRIVATE_KEY
    assert.ok(configured, 'JWT_PRIVATE_KEY must be set for the test run')
    assert.equal(spkiPem(publicKey), spkiPem(configured))
  })
})
