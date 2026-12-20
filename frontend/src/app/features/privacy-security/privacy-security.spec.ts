/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type ComponentFixture, TestBed } from '@angular/core/testing'
import { PrivacySecurity } from './privacy-security'
import { RouterOutlet } from '@angular/router'

describe('PrivacySecurity', () => {
    let component: PrivacySecurity
    let fixture: ComponentFixture<PrivacySecurity>

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                RouterOutlet,
                PrivacySecurity
            ]
        }).compileComponents()
    })

    beforeEach(() => {
        fixture = TestBed.createComponent(PrivacySecurity)
        component = fixture.componentInstance
        fixture.detectChanges()
    })

    it('should compile', () => {
        expect(component).toBeTruthy()
    })
})
