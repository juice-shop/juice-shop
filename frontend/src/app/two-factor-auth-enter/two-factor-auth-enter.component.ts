/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, NgZone, inject, signal, ChangeDetectionStrategy } from '@angular/core'
import { FormField, FormRoot, form, maxLength, minLength, pattern, required } from '@angular/forms/signals'
import { TwoFactorAuthService } from '../Services/two-factor-auth-service'
import { CookieService } from 'ngy-cookie'
import { UserService } from '../Services/user.service'
import { Router } from '@angular/router'
import { library } from '@fortawesome/fontawesome-svg-core'
import { faUnlockAlt } from '@fortawesome/free-solid-svg-icons'
import { MatButtonModule } from '@angular/material/button'
import { MatTooltip } from '@angular/material/tooltip'
import { MatIconModule } from '@angular/material/icon'
import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule, MatLabel, MatSuffix, MatHint, MatError } from '@angular/material/form-field'

import { TranslateModule } from '@ngx-translate/core'
import { MatCardModule } from '@angular/material/card'

library.add(faUnlockAlt)

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-two-factor-auth-enter',
  templateUrl: './two-factor-auth-enter.component.html',
  styleUrls: ['./two-factor-auth-enter.component.scss'],
  imports: [MatCardModule, TranslateModule, FormRoot, FormField, MatFormFieldModule, MatLabel, MatInputModule, MatIconModule, MatSuffix, MatTooltip, MatHint, MatError, MatButtonModule, MatIconModule]
})
export class TwoFactorAuthEnterComponent {
  private readonly twoFactorAuthService = inject(TwoFactorAuthService)
  private readonly cookieService = inject(CookieService)
  private readonly userService = inject(UserService)
  private readonly router = inject(Router)
  private readonly ngZone = inject(NgZone)

  public readonly twoFactorModel = signal({ token: '' })

  public readonly twoFactorForm = form(this.twoFactorModel, (s) => {
    required(s.token)
    minLength(s.token, 6)
    maxLength(s.token, 6)
    pattern(s.token, /^\d{6}$/)
  })

  public errored = false

  verify () {
    const token = this.twoFactorModel().token

    this.twoFactorAuthService.verify(token).subscribe({
      next: (authentication) => {
        localStorage.setItem('token', authentication.token)
        const expires = new Date()
        expires.setHours(expires.getHours() + 8)
        this.cookieService.put('token', authentication.token, { expires })
        sessionStorage.setItem('bid', authentication.bid?.toString())
        /* Use userService to notifiy if user has logged in */
        /* this.userService.isLoggedIn = true; */
        this.userService.isLoggedIn.next(true)
        this.ngZone.run(async () => await this.router.navigate(['/search']))
      },
      error: (error) => {
        this.errored = true
        setTimeout(() => {
          this.errored = false
        }, 5 * 1000)
        return error
      }
    })
  }
}