/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, type OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core'
import { DatePipe } from '@angular/common'
import { firstValueFrom } from 'rxjs'
import { TranslateModule } from '@ngx-translate/core'
import { MatButtonModule } from '@angular/material/button'
import { MatCardModule } from '@angular/material/card'
import { MatIconModule } from '@angular/material/icon'
import { MatTooltip } from '@angular/material/tooltip'

import { type PasskeyCredential, PasskeyService } from '../../../../shared/services/passkey.service'
import { SnackBarHelperService } from '../../../../shared/services/snack-bar-helper.service'
import { passkeyProviders } from './passkey-providers'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-manage-passkeys',
  templateUrl: './manage-passkeys.html',
  styleUrls: ['./manage-passkeys.scss'],
  imports: [MatCardModule, TranslateModule, MatButtonModule, MatIconModule, MatTooltip, DatePipe]
})
export class ManagePasskeys implements OnInit {
  private readonly passkeyService = inject(PasskeyService)
  private readonly snackBarHelperService = inject(SnackBarHelperService)

  public readonly credentials = signal<PasskeyCredential[]>([])
  public readonly error = signal<string | undefined>(undefined)
  public readonly busy = signal(false)

  providerName (aaguid: string): string | undefined {
    return passkeyProviders[aaguid]
  }

  ngOnInit (): void {
    void this.loadCredentials()
  }

  async loadCredentials () {
    try {
      this.credentials.set(await firstValueFrom(this.passkeyService.listCredentials()))
    } catch (err: any) {
      this.error.set(err?.error?.error || err?.message)
    }
  }

  async addPasskey () {
    this.error.set(undefined)
    this.busy.set(true)
    try {
      const { options, regToken } = await firstValueFrom(this.passkeyService.registerOptions())
      const attestation = await this.passkeyService.createAttestation(options)
      await firstValueFrom(this.passkeyService.registerVerify(attestation, regToken))
      await this.loadCredentials()
      this.snackBarHelperService.open('CONFIRM_PASSKEY_ADDED', 'confirmBar')
    } catch (err: any) {
      this.error.set(err?.error?.error || err?.message)
    } finally {
      this.busy.set(false)
    }
  }

  async removePasskey (id: number) {
    this.error.set(undefined)
    try {
      await firstValueFrom(this.passkeyService.deleteCredential(id))
      await this.loadCredentials()
      this.snackBarHelperService.open('CONFIRM_PASSKEY_REMOVED', 'confirmBar')
    } catch (err: any) {
      this.error.set(err?.error?.error || err?.message)
    }
  }
}
