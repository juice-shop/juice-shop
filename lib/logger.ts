/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request } from 'express'

// Structured, one-line JSON logs. Callers must never pass passwords, password hashes, tokens or SQL.

// Security audit trail (login, token issuance, product writes): `timestamp` and `event` always win
// over same-named keys in `fields`.
export const securityLog = (event: string, fields: Record<string, unknown> = {}) => {
  console.log(JSON.stringify({ ...fields, timestamp: new Date().toISOString(), event }))
}

const asString = (value: unknown, fallback: string) => typeof value === 'string' ? value : fallback

// Unhandled errors: only name and message plus the request method and route. The error object is
// never logged whole: database errors carry `sql` and `parameters` (e-mails, password hashes).
export const errorLog = (err: unknown, req: Pick<Request, 'method' | 'path'>) => {
  const e = (typeof err === 'object' && err !== null ? err : {}) as { name?: unknown, message?: unknown }
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    name: asString(e.name, 'Error'),
    message: asString(e.message, typeof err === 'string' ? err : ''),
    method: req.method,
    route: req.path
  }))
}
