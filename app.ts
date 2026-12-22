/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import validateDependencies from './lib/startup/validateDependenciesBasic'

async function app () {
  await validateDependencies()

  const server = await import('./server.js')
  await server.start()
}

app()
  .catch(err => {
    throw err
  })
