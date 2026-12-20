/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { ChangeDetectorRef, Component, type OnDestroy, type OnInit, inject, ChangeDetectionStrategy } from '@angular/core'
import { interval, of, type Subscription } from 'rxjs'
import { catchError, startWith, switchMap } from 'rxjs/operators'
import { Configuration } from '../../../../core/services/configuration'
import { CtfNotificationData, type SystemWideNotificationResponse } from '../../ctf-notification-data'
import { MatButtonModule } from '@angular/material/button'
import { MatCardModule } from '@angular/material/card'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-ctf-system-wide-notification',
  templateUrl: './ctf-system-wide-notification.html',
  styleUrls: ['./ctf-system-wide-notification.scss'],
  imports: [MatCardModule, MatButtonModule]
})
export class CtfSystemWideNotification implements OnInit, OnDestroy {
  private readonly configurationService = inject(Configuration)
  private readonly notificationService = inject(CtfNotificationData)
  private readonly ref = inject(ChangeDetectorRef)

  public notification: SystemWideNotificationResponse | null = null
  private dismissedAt: string | null = null
  private subscription: Subscription | null = null

  ngOnInit (): void {
    this.configurationService.getApplicationConfiguration().subscribe((config) => {
      const url = config?.ctf?.systemWideNotifications?.url
      const pollFrequencySeconds = config?.ctf?.systemWideNotifications?.pollFrequencySeconds
      if (!url || !pollFrequencySeconds) {
        return
      }

      this.subscription = interval(pollFrequencySeconds * 1000).pipe(
        startWith(0),
        switchMap(() => this.notificationService.fetchNotification(url).pipe(
          catchError(() => of(null))
        ))
      ).subscribe((data) => {
        if (data?.enabled && data.message && data.updatedAt !== this.dismissedAt) {
          this.notification = data
        } else {
          this.notification = null
        }
        this.ref.detectChanges()
      })
    })
  }

  ngOnDestroy (): void {
    this.subscription?.unsubscribe()
  }

  dismiss (): void {
    if (this.notification) {
      this.dismissedAt = this.notification.updatedAt
      this.notification = null
      this.ref.detectChanges()
    }
  }
}
