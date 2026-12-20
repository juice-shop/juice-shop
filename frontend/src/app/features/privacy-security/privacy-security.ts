/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, ChangeDetectionStrategy } from '@angular/core'
import { RouterOutlet } from '@angular/router'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-privacy-security',
  templateUrl: './privacy-security.html',
  styleUrls: ['./privacy-security.scss'],
  imports: [RouterOutlet]
})
export class PrivacySecurity {}
