/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, ChangeDetectionStrategy } from '@angular/core'
import { dom } from '@fortawesome/fontawesome-svg-core'
import { RouterOutlet } from '@angular/router'
import { Welcome } from './core/components/welcome/welcome'
import { ChallengeSolvedNotification } from './core/components/challenge-solved-notification/challenge-solved-notification'
import { CtfSystemWideNotification } from './core/components/ctf-system-wide-notification/ctf-system-wide-notification'
import { ServerStartedNotification } from './core/components/server-started-notification/server-started-notification'
import { Navbar } from './core/components/navbar/navbar'
import { Sidenav } from './core/components/sidenav/sidenav'
import { MatSidenavContainer, MatSidenav } from '@angular/material/sidenav'

dom.watch()

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
  imports: [MatSidenavContainer, MatSidenav, Sidenav, Navbar, ServerStartedNotification, ChallengeSolvedNotification, CtfSystemWideNotification, Welcome, RouterOutlet]
})
export class App {
}
