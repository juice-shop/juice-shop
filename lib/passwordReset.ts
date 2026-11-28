/*
 * T06 fix (RGR, variant 19): password reset requires a one-time token delivered out of band.
 * The security question alone is no longer enough to take over an account.
 *
 * - token: 32 random bytes (base64url), valid for 15 minutes, single use, bound to one e-mail;
 * - only the SHA-256 of the token is kept in memory;
 * - "delivery" is simulated by appending a message to logs/mail-outbox.jsonl (the lab has no SMTP).
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const TOKEN_TTL_MS = 15 * 60 * 1000
const OUTBOX = process.env.MAIL_OUTBOX ?? path.resolve('logs', 'mail-outbox.jsonl')

interface PendingReset { tokenHash: Buffer, expiresAt: number }
const pending = new Map<string, PendingReset>()

const sha256 = (value: string) => crypto.createHash('sha256').update(value).digest()
const normalize = (email: unknown) => String(email ?? '').trim().toLowerCase()

export function issueResetToken (email: string): void {
  const token = crypto.randomBytes(32).toString('base64url')
  pending.set(normalize(email), { tokenHash: sha256(token), expiresAt: Date.now() + TOKEN_TTL_MS })
  fs.mkdirSync(path.dirname(OUTBOX), { recursive: true })
  fs.appendFileSync(OUTBOX, JSON.stringify({ to: normalize(email), subject: 'Password reset', token, sentAt: new Date().toISOString() }) + '\n')
}

/** Returns true only for a valid, unexpired token issued for this e-mail. The token is removed on any attempt. */
export function consumeResetToken (email: unknown, token: unknown): boolean {
  const key = normalize(email)
  const entry = pending.get(key)
  if (entry == null || typeof token !== 'string' || token.length === 0) return false
  pending.delete(key)
  if (Date.now() > entry.expiresAt) return false
  const candidate = sha256(token)
  return candidate.length === entry.tokenHash.length && crypto.timingSafeEqual(candidate, entry.tokenHash)
}
