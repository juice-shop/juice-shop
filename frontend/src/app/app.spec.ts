/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { ServerStartedNotification } from './features/app-shell/components/server-started-notification/server-started-notification'
import { TranslateModule, TranslateService } from '@ngx-translate/core'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { RouterTestingModule } from '@angular/router/testing'
import { provideZoneChangeDetection } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { App } from './app'
import { Navbar } from './features/app-shell/components/navbar/navbar'
import { Sidenav } from './features/app-shell/components/sidenav/sidenav'
import { Welcome } from './features/app-shell/components/welcome/welcome'
import { ChallengeSolvedNotification } from './features/app-shell/components/challenge-solved-notification/challenge-solved-notification'

import { MatSelectModule } from '@angular/material/select'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatToolbarModule } from '@angular/material/toolbar'
import { MatIconModule } from '@angular/material/icon'
import { MatButtonModule } from '@angular/material/button'
import { MatSidenavModule } from '@angular/material/sidenav'
import { MatMenuModule } from '@angular/material/menu'
import { MatTooltipModule } from '@angular/material/tooltip'
import { MatListModule } from '@angular/material/list'
import { MatCardModule } from '@angular/material/card'
import { MatRadioModule } from '@angular/material/radio'
import { MatDividerModule } from '@angular/material/divider'
import { MatDialogModule } from '@angular/material/dialog'
import { LoginGuard } from './app-guard'
import { MatInputModule } from '@angular/material/input'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { MatSearchBar } from './shared/components/mat-search-bar/mat-search-bar'
import { CookieModule } from 'ngy-cookie'
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'

describe('App', () => {
  let app: App

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule,
        MatToolbarModule,
        CookieModule.forRoot(),
        TranslateModule.forRoot(),
        MatIconModule,
        MatCardModule,
        MatFormFieldModule,
        MatSelectModule,
        MatInputModule,
        MatButtonModule,
        MatSidenavModule,
        MatMenuModule,
        MatTooltipModule,
        MatSnackBarModule,
        MatRadioModule,
        MatDividerModule,
        MatListModule,
        MatDialogModule,
        Navbar,
        Welcome,
        Sidenav,
        ChallengeSolvedNotification,
        ServerStartedNotification,
        MatSearchBar,
        App],
      providers: [TranslateService, LoginGuard, provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting(), provideZoneChangeDetection()]
    }).compileComponents()
  })

  beforeEach(() => {
    const fixture = TestBed.createComponent(App)
    app = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create the app', () => {
    expect(app).toBeTruthy()
  })
})
