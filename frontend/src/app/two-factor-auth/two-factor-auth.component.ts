/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core'
import { FormField, FormRoot, form, pattern, required } from '@angular/forms/signals'

import { TwoFactorAuthService } from '../Services/two-factor-auth-service'
import { ConfigurationService } from '../Services/configuration.service'

import { library } from '@fortawesome/fontawesome-svg-core'
import { faSave, faUnlockAlt } from '@fortawesome/free-solid-svg-icons'

import { forkJoin } from 'rxjs'
import { TranslateService, TranslateModule } from '@ngx-translate/core'
import { MatSnackBar } from '@angular/material/snack-bar'
import { SnackBarHelperService } from '../Services/snack-bar-helper.service'
import { MatTooltip } from '@angular/material/tooltip'
import { MatIconModule } from '@angular/material/icon'
import { MatButtonModule } from '@angular/material/button'
import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule, MatLabel, MatError, MatSuffix, MatHint } from '@angular/material/form-field'

import { MatCardModule } from '@angular/material/card'
import { QRCodeComponent } from 'angularx-qrcode'

library.add(faUnlockAlt, faSave)

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-two-factor-auth',
  templateUrl: './two-factor-auth.component.html',
  styleUrls: ['./two-factor-auth.component.scss'],
  imports: [MatCardModule, TranslateModule, FormRoot, FormField, MatFormFieldModule, MatLabel, MatInputModule, MatButtonModule, QRCodeComponent, MatError, MatIconModule, MatSuffix, MatTooltip, MatHint, MatIconModule]
})
export class TwoFactorAuthComponent implements OnInit {
  private readonly twoFactorAuthService = inject(TwoFactorAuthService)
  private readonly configurationService = inject(ConfigurationService)
  private readonly snackBar = inject(MatSnackBar)
  private readonly translateService = inject(TranslateService)
  private readonly snackBarHelperService = inject(SnackBarHelperService)

  public data?: string

  public readonly twoFactorSetupModel = signal({
    password: '',
    initialToken: ''
  })

  public readonly twoFactorSetupForm = form(this.twoFactorSetupModel, (s) => {
    required(s.password)
    required(s.initialToken)
    pattern(s.initialToken, /^\d{6}$/)
  })

  public readonly twoFactorDisableModel = signal({ password: '' })

  public readonly twoFactorDisableForm = form(this.twoFactorDisableModel, (s) => {
    required(s.password)
  })

  public setupStatus: boolean | null = null
  public errored: boolean | null = null

  public totpUrl?: string
  public totpSecret?: string
  private setupToken?: string

  private appName = 'OWASP Juice Shop'

  ngOnInit (): void {
    this.updateStatus()
  }

  updateStatus () {
    const status = this.twoFactorAuthService.status()
    const config = this.configurationService.getApplicationConfiguration()

    forkJoin([status, config]).subscribe({
      next: ([{ setup, email, secret, setupToken }, config]) => {
        this.setupStatus = setup
        this.appName = config.application.name
        if (!setup) {
          const encodedAppName = encodeURIComponent(this.appName)
          this.totpUrl = `otpauth://totp/${encodedAppName}:${email}?secret=${secret}&issuer=${encodedAppName}`
          this.totpSecret = secret
          this.setupToken = setupToken
        }
      },
      error: () => {
        console.log('Failed to fetch 2fa status')
      }
    })
    return status
  }

  setup () {
    const { password, initialToken } = this.twoFactorSetupModel()
    this.twoFactorAuthService.setup(
      password,
      initialToken,
      this.setupToken
    ).subscribe({
      next: () => {
        this.setupStatus = true
        this.snackBarHelperService.open('CONFIRM_2FA_SETUP')
      },
      error: () => {
        this.twoFactorSetupForm.password().reset()
        this.twoFactorSetupForm.initialToken().reset()
        this.errored = true
      }
    })
  }

  disable () {
    this.twoFactorAuthService.disable(
      this.twoFactorDisableModel().password
    ).subscribe({
      next: () => {
        this.updateStatus().subscribe(
          () => {
            this.setupStatus = false
          }
        )
        this.snackBarHelperService.open('CONFIRM_2FA_DISABLE')
      },
      error: () => {
        this.twoFactorDisableForm.password().reset()
        this.errored = true
      }
    })
  }
}