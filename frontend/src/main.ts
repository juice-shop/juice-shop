/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { enableProdMode } from '@angular/core'
import { bootstrapApplication } from '@angular/platform-browser'

import { environment } from './environments/environment'
import { App } from './app/app'
import { appConfig } from './app/app.config'

if (environment.production) {
    enableProdMode()
}

bootstrapApplication(App, appConfig)
    .catch((err: Error) => console.log(err))
