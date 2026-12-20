/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'

import { Tags } from './tags'
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'

describe('Tags', () => {
    beforeEach(() => TestBed.configureTestingModule({
        imports: [],
        providers: [Tags, provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()]
    }))

    it('should be created', () => {
        const service: Tags = TestBed.inject(Tags)
        expect(service).toBeTruthy()
    })

    it('should get the tag groups through the rest API', () => {
        const service = TestBed.inject(Tags)
        const httpMock = TestBed.inject(HttpTestingController)

        let res: any
        service.getTagGroups().subscribe((data) => (res = data))

        const req = httpMock.expectOne('http://localhost:3000/rest/tags')
        req.flush({ Technology: ['Web3'] })

        expect(req.request.method).toBe('GET')
        expect(res).toEqual({ Technology: ['Web3'] })

        httpMock.verify()
    })

    it('should handle error when getting the tag groups', () => {
        const service = TestBed.inject(Tags)
        const httpMock = TestBed.inject(HttpTestingController)

        let capturedError: any
        service.getTagGroups().subscribe({ next: () => { }, error: (e) => { capturedError = e } })
        const req = httpMock.expectOne('http://localhost:3000/rest/tags')
        req.flush(null, { status: 503, statusText: 'Service Unavailable' })
        expect(capturedError).toBeTruthy()
        expect(capturedError.status).toBe(503)
        httpMock.verify()
    })
})
