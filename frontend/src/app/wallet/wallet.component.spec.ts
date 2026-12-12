/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { TranslateModule, TranslateService } from '@ngx-translate/core'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { MatCardModule } from '@angular/material/card'
import { MatFormFieldModule } from '@angular/material/form-field'
import { type ComponentFixture, TestBed } from '@angular/core/testing'
import { MatInputModule } from '@angular/material/input'

import { of, throwError } from 'rxjs'
import { RouterTestingModule } from '@angular/router/testing'
import { MatGridListModule } from '@angular/material/grid-list'
import { WalletComponent } from './wallet.component'
import { WalletService } from '../Services/wallet.service'
import { EventEmitter, provideZoneChangeDetection } from '@angular/core'
import { MatSnackBar } from '@angular/material/snack-bar'
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'

describe('WalletComponent', () => {
    let component: WalletComponent
    let fixture: ComponentFixture<WalletComponent>
    let walletService
    let translateService
    let snackBar: any

    beforeEach(async () => {
        walletService = {
            get: vi.fn().mockName("AddressService.get"),
            put: vi.fn().mockName("AddressService.put")
        }
        walletService.get.mockReturnValue(of({}))
        walletService.put.mockReturnValue(of({}))
        translateService = {
            get: vi.fn().mockName("TranslateService.get")
        }
        translateService.get.mockReturnValue(of({}))
        translateService.onLangChange = new EventEmitter()
        translateService.onTranslationChange = new EventEmitter()
        translateService.onFallbackLangChange = new EventEmitter()
        translateService.onDefaultLangChange = new EventEmitter()
        snackBar = {
            open: vi.fn().mockName("MatSnackBar.open")
        }

        TestBed.configureTestingModule({
            imports: [RouterTestingModule,
                TranslateModule.forRoot(),
                MatCardModule,
                MatFormFieldModule,
                MatInputModule,
                MatGridListModule,
                WalletComponent],
            providers: [
                { provide: WalletService, useValue: walletService },
                { provide: TranslateService, useValue: translateService },
                { provide: MatSnackBar, useValue: snackBar },
                provideHttpClient(withInterceptorsFromDi()),
                provideHttpClientTesting(),
                provideZoneChangeDetection()
            ]
        })
            .compileComponents()
    })

    beforeEach(() => {
        fixture = TestBed.createComponent(WalletComponent)
        component = fixture.componentInstance
        fixture.detectChanges()
    })

    it('should create', () => {
        expect(component).toBeTruthy()
    })

    it('should be compulsory to provide amount', () => {
        component.walletModel.update((model) => ({ ...model, amount: null }))
        expect(component.walletForm.amount().valid()).toBeFalsy()
    })

    it('amount should be in the range [10, 1000]', () => {
        component.walletModel.update((model) => ({ ...model, amount: -1 }))
        expect(component.walletForm.amount().valid()).toBeFalsy()
        component.walletModel.update((model) => ({ ...model, amount: 10000000000 }))
        expect(component.walletForm.amount().valid()).toBeFalsy()
        component.walletModel.update((model) => ({ ...model, amount: 10 }))
        expect(component.walletForm.amount().valid()).toBe(true)
        component.walletModel.update((model) => ({ ...model, amount: 1000 }))
        expect(component.walletForm.amount().valid()).toBe(true)
    })

    it('should hold balance returned by backend API', () => {
        walletService.get.mockReturnValue(of(100))
        component.ngOnInit()
        fixture.detectChanges()
        expect(component.balance).toBe('100.00')
    })

    it('should log error while getting balance from backend API directly to browser console', () => {
        walletService.get.mockReturnValue(throwError('Error'))
        console.log = vi.fn()
        component.ngOnInit()
        expect(console.log).toHaveBeenCalledWith('Error')
    })
})