/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog'
import { MatDividerModule } from '@angular/material/divider'
import { type ComponentFixture, TestBed } from '@angular/core/testing'

import { TranslateModule } from '@ngx-translate/core'
import { QrCode } from './qr-code'
import { MatButtonModule } from '@angular/material/button'
import { QRCodeComponent as NgQrCodeComponent } from 'angularx-qrcode'

describe('QrCode', () => {
    let component: QrCode
    let fixture: ComponentFixture<QrCode>

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                TranslateModule.forRoot(),
                NgQrCodeComponent,
                MatDividerModule,
                MatButtonModule,
                MatDialogModule,
                QrCode
            ],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: { data: 'data', url: 'url', address: 'address', title: 'title' } }
            ]
        })
            .compileComponents()
    })

    beforeEach(() => {
        fixture = TestBed.createComponent(QrCode)
        component = fixture.componentInstance
        fixture.detectChanges()
    })

    it('should create', () => {
        expect(component).toBeTruthy()
        component.ngOnInit()
        expect(component.title).toBe('title')
        expect(component.url).toBe('url')
        expect(component.address).toBe('address')
        expect(component.data).toBe('data')
    })
})
