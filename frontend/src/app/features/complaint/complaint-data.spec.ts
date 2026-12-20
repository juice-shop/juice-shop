/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'

import { ComplaintData } from './complaint-data'
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'

describe('ComplaintData', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [ComplaintData, provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()]
        })
    })

    it('should be created', () => {
        const service = TestBed.inject(ComplaintData)

        expect(service).toBeTruthy()
    })

    it('should create complaint directly via the rest api', () => {
        const service = TestBed.inject(ComplaintData)
        const httpMock = TestBed.inject(HttpTestingController)

        let res: any
        service.save(null).subscribe((data) => (res = data))
        const req = httpMock.expectOne('http://localhost:3000/api/Complaints/')
        req.flush({ data: 'apiResponse' })
        expect(req.request.method).toBe('POST')
        expect(req.request.body).toBeNull()
        expect(res).toBe('apiResponse')
        httpMock.verify()
    })

    it('should handle error when creating complaint', () => {
        const service = TestBed.inject(ComplaintData)
        const httpMock = TestBed.inject(HttpTestingController)

        let capturedError: any
        service.save({ foo: 'bar' }).subscribe({ next: () => { }, error: (e) => { capturedError = e } })
        const req = httpMock.expectOne('http://localhost:3000/api/Complaints/')
        req.flush(null, { status: 400, statusText: 'Bad Request' })
        expect(capturedError).toBeTruthy()
        expect(capturedError.status).toBe(400)
        httpMock.verify()
    })
})
