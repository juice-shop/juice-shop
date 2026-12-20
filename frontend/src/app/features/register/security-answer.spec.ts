/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'

import { SecurityAnswer } from './security-answer'
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'

describe('SecurityAnswer', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [SecurityAnswer, provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()]
        })
    })

    it('should be created', () => {
        const service = TestBed.inject(SecurityAnswer)

        expect(service).toBeTruthy()
    })

    it('should create feedback directly via the rest api', () => {
        const service = TestBed.inject(SecurityAnswer)
        const httpMock = TestBed.inject(HttpTestingController)

        let res: any
        service.save(null).subscribe((data) => (res = data))
        const req = httpMock.expectOne('http://localhost:3000/api/SecurityAnswers/')
        req.flush({ data: 'apiResponse' })
        expect(req.request.method).toBe('POST')
        expect(req.request.body).toBeFalsy()
        expect(res).toBe('apiResponse')
        httpMock.verify()
    })

    it('should handle error when creating a security answer', () => {
        const service = TestBed.inject(SecurityAnswer)
        const httpMock = TestBed.inject(HttpTestingController)

        let capturedError: any
        service.save({ a: 1 }).subscribe({ next: () => { throw new Error('expected error') }, error: (e) => { capturedError = e } })
        const req = httpMock.expectOne('http://localhost:3000/api/SecurityAnswers/')
        req.error(new ErrorEvent('Request failed'), { status: 400, statusText: 'Bad Request' })
        expect(capturedError.status).toBe(400)
        httpMock.verify()
    })
})
