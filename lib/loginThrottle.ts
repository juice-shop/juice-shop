/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// In-memory login throttle (RC09): locks an account after consecutive failed logins and caps the
// number of login attempts per client IP. State lives in this process only.

import { type Request, type Response, type NextFunction } from 'express'

export const MAX_FAILURES_PER_EMAIL = 5
export const LOCKOUT_MS = 15 * 60 * 1000
export const MAX_ATTEMPTS_PER_IP = 100
export const IP_WINDOW_MS = 15 * 60 * 1000

interface EmailState { failures: number, lockedUntil: number }
interface IpState { count: number, windowStart: number }

export interface LoginThrottle {
  middleware: () => (req: Request, res: Response, next: NextFunction) => void
  recordFailure: (email: string) => void
  recordSuccess: (email: string) => void
  reset: () => void
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

export function createLoginThrottle (now: () => number = Date.now): LoginThrottle {
  const byEmail = new Map<string, EmailState>()
  const byIp = new Map<string, IpState>()

  const tooMany = (res: Response, retryAfterMs: number) => {
    res.set('Retry-After', String(Math.max(1, Math.ceil(retryAfterMs / 1000))))
    res.status(429).send('Too many login attempts. Try again later.')
  }

  // Counts every attempt from the IP; returns ms until the window resets when over the limit.
  const hitIp = (ip: string, t: number): number => {
    let state = byIp.get(ip)
    if (state === undefined || t - state.windowStart >= IP_WINDOW_MS) {
      state = { count: 0, windowStart: t }
      byIp.set(ip, state)
    }
    state.count++
    return state.count > MAX_ATTEMPTS_PER_IP ? state.windowStart + IP_WINDOW_MS - t : 0
  }

  // Returns ms until the account lock expires, 0 when not locked.
  const lockRemaining = (email: string, t: number): number => {
    const state = byEmail.get(email)
    if (state === undefined || state.lockedUntil === 0) return 0
    if (t >= state.lockedUntil) {
      byEmail.delete(email)
      return 0
    }
    return state.lockedUntil - t
  }

  const sweep = (t: number) => {
    for (const [ip, state] of byIp) if (t - state.windowStart >= IP_WINDOW_MS) byIp.delete(ip)
    for (const [email, state] of byEmail) if (state.lockedUntil !== 0 && t >= state.lockedUntil) byEmail.delete(email)
  }
  let lastSweep = now()

  return {
    middleware: () => (req: Request, res: Response, next: NextFunction) => {
      const t = now()
      if (t - lastSweep >= IP_WINDOW_MS) {
        sweep(t)
        lastSweep = t
      }
      const ipWait = hitIp(req.ip ?? 'unknown', t)
      if (ipWait > 0) {
        tooMany(res, ipWait)
        return
      }
      const email = req.body?.email
      if (typeof email === 'string') {
        const wait = lockRemaining(normalizeEmail(email), t)
        if (wait > 0) {
          tooMany(res, wait)
          return
        }
      }
      next()
    },
    recordFailure: (email: string) => {
      const key = normalizeEmail(email)
      const state = byEmail.get(key) ?? { failures: 0, lockedUntil: 0 }
      state.failures++
      if (state.failures >= MAX_FAILURES_PER_EMAIL) state.lockedUntil = now() + LOCKOUT_MS
      byEmail.set(key, state)
    },
    recordSuccess: (email: string) => {
      byEmail.delete(normalizeEmail(email))
    },
    reset: () => {
      byEmail.clear()
      byIp.clear()
    }
  }
}
