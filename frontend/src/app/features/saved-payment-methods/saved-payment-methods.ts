/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, ChangeDetectionStrategy } from '@angular/core'
import { PaymentMethod } from '../payment/components/payment-method/payment-method'
import { MatCardModule } from '@angular/material/card'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-saved-payment-methods',
  templateUrl: './saved-payment-methods.html',
  styleUrls: ['./saved-payment-methods.scss'],
  imports: [MatCardModule, PaymentMethod]
})

export class SavedPaymentMethods {
}
