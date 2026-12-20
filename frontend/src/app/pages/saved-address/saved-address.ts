/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, ChangeDetectionStrategy } from '@angular/core'
import { Address } from '../../address/address'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-saved-address',
  templateUrl: './saved-address.html',
  styleUrls: ['./saved-address.scss'],
  imports: [Address]
})

export class SavedAddress {
}
