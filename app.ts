/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { start } from './server'

start().catch((err) => {
  console.error(err)
  process.exit(1)
})
