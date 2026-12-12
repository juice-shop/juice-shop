/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, NgZone, type OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core'
import { WalletService } from '../Services/wallet.service'
import { FormField, form, max, min, required } from '@angular/forms/signals'
import { Router } from '@angular/router'
import { MatButtonModule } from '@angular/material/button'

import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule, MatLabel, MatError } from '@angular/material/form-field'
import { TranslateModule } from '@ngx-translate/core'
import { MatCardModule } from '@angular/material/card'
import { MatIconModule } from '@angular/material/icon'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-wallet',
  templateUrl: './wallet.component.html',
  styleUrls: ['./wallet.component.scss'],
  imports: [MatCardModule, TranslateModule, MatFormFieldModule, MatLabel, FormField, MatInputModule, MatError, MatButtonModule, MatIconModule]
})
export class WalletComponent implements OnInit {
  private readonly router = inject(Router)
  private readonly walletService = inject(WalletService)
  private readonly ngZone = inject(NgZone)

  public balance: string

  public readonly walletModel = signal<{ amount: number | null }>({ amount: null })

  public readonly walletForm = form(this.walletModel, (s) => {
    required(s.amount)
    min(s.amount, 10)
    max(s.amount, 1000)
  })

  ngOnInit (): void {
    this.walletService.get().subscribe({
      next: (balance) => {
        this.balance = parseFloat(balance).toFixed(2)
      },
      error: (err) => {
        console.log(err)
      }
    })
  }

  continue () {
    sessionStorage.setItem('walletTotal', String(this.walletModel().amount))
    this.ngZone.run(async () => await this.router.navigate(['/payment', 'wallet']))
  }
}