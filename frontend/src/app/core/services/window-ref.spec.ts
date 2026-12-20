/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { TestBed } from '@angular/core/testing'

import { WindowRef } from './window-ref'

describe('WindowRef', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [WindowRef]
        })
    })

    it('should be created', () => {
        const service = TestBed.inject(WindowRef)

        expect(service).toBeTruthy()
    })
})
