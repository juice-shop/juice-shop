/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { TestBed } from '@angular/core/testing'

import { SocketIo } from './socket-io'

describe('SocketIo', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [SocketIo]
        })
    })

    it('should be created', () => {
        const service = TestBed.inject(SocketIo)

        expect(service).toBeTruthy()
    })
})
