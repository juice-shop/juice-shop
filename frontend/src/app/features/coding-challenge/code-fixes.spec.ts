import { TestBed } from '@angular/core/testing'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { CodeFixes } from './code-fixes'
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'

describe('CodeFixes', () => {
    let service: CodeFixes

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [CodeFixes, provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()]
        })
        service = TestBed.inject(CodeFixes)
    })

    it('should be created', () => {
        expect(service).toBeTruthy()
    })

    it('should get fixes directly from the rest api', () => {
        const service = TestBed.inject(CodeFixes)
        const httpMock = TestBed.inject(HttpTestingController)

        let res: any
        service.get('testKey').subscribe((data) => (res = data))
        const req = httpMock.expectOne('http://localhost:3000/snippets/fixes/testKey')
        req.flush('apiResponse')
        expect(req.request.method).toBe('GET')
        expect(res).toBe('apiResponse')
        httpMock.verify()
    })

    it('should handle error when getting fixes', () => {
        const service = TestBed.inject(CodeFixes)
        const httpMock = TestBed.inject(HttpTestingController)

        let capturedError: any
        service.get('testKey').subscribe({ next: () => { }, error: (e) => { capturedError = e } })
        const req = httpMock.expectOne('http://localhost:3000/snippets/fixes/testKey')
        req.flush(null, { status: 500, statusText: 'Server Error' })
        expect(capturedError).toBeTruthy()
        expect(capturedError.status).toBe(500)
        httpMock.verify()
    })

    it('should submit solution for "Fit It" phase of coding challenge via the rest api', () => {
        const service = TestBed.inject(CodeFixes)
        const httpMock = TestBed.inject(HttpTestingController)

        let res: any
        service.check('testChallenge', 1).subscribe((data) => (res = data))
        const req = httpMock.expectOne('http://localhost:3000/snippets/fixes')
        req.flush('apiResponse')
        expect(req.request.method).toBe('POST')
        expect(req.request.body).toEqual({ key: 'testChallenge', selectedFix: 1 })
        expect(res).toBe('apiResponse')
        httpMock.verify()
    })
})
