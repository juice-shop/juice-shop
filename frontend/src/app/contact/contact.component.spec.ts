/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { TranslateModule, TranslateService } from '@ngx-translate/core'
import { CaptchaService } from '../Services/captcha.service'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { UserService } from '../Services/user.service'
import { MatCardModule } from '@angular/material/card'
import { MatFormFieldModule } from '@angular/material/form-field'
import { type ComponentFixture, TestBed } from '@angular/core/testing'
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar'
import { EventEmitter } from '@angular/core'
import { ContactComponent } from './contact.component'
import { MatInputModule } from '@angular/material/input'
import { FormsModule } from '@angular/forms'
import { FeedbackService } from '../Services/feedback.service'
import { MatSliderModule } from '@angular/material/slider'
import { of, throwError } from 'rxjs'
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'

describe('ContactComponent', () => {
    let component: ContactComponent
    let fixture: ComponentFixture<ContactComponent>
    let userService: any
    let feedbackService: any
    let captchaService: any
    let snackBar: any
    let translateService

    beforeEach(async () => {
        translateService = {
            get: vi.fn().mockName("TranslateService.get")
        }
        translateService.get.mockReturnValue(of({}))
        translateService.onLangChange = new EventEmitter()
        translateService.onTranslationChange = new EventEmitter()
        translateService.onFallbackLangChange = new EventEmitter()
        translateService.onDefaultLangChange = new EventEmitter()
        userService = {
            whoAmI: vi.fn().mockName("UserService.whoAmI")
        }
        userService.whoAmI.mockReturnValue(of({}))
        snackBar = {
            open: vi.fn().mockName("MatSnackBar.open")
        }
        feedbackService = {
            save: vi.fn().mockName("FeedbackService.save")
        }
        feedbackService.save.mockReturnValue(of({}))
        captchaService = {
            getCaptcha: vi.fn().mockName("CaptchaService.getCaptcha")
        }
        captchaService.getCaptcha.mockReturnValue(of({}))

        await TestBed.configureTestingModule({
            imports: [TranslateModule.forRoot(),
                FormsModule,
                MatSliderModule,
                MatCardModule,
                MatFormFieldModule,
                MatInputModule,
                MatSnackBarModule,
                ContactComponent],
            providers: [
                { provide: UserService, useValue: userService },
                { provide: MatSnackBar, useValue: snackBar },
                { provide: FeedbackService, useValue: feedbackService },
                { provide: CaptchaService, useValue: captchaService },
                { provide: TranslateService, useValue: translateService },
                provideHttpClient(withInterceptorsFromDi()),
                provideHttpClientTesting()
            ]
        })
            .compileComponents()
    })

    beforeEach(() => {
        fixture = TestBed.createComponent(ContactComponent)
        component = fixture.componentInstance
        fixture.detectChanges()
    })

    it('should create', () => {
        expect(component).toBeTruthy()
    })

    it('should reinitizalise forms by calling resetForm', () => {
        component.contactModel.update((model) => ({
            ...model,
            feedback: 'feedback',
            captcha: 'captcha',
            author: 'author'
        }))
        component.resetForm()
        expect(component.contactModel().feedback).toBe('')
        expect(component.contactForm.feedback().pristine()).toBe(true)
        expect(component.contactForm.feedback().touched()).toBe(false)
        expect(component.contactModel().captcha).toBe('')
        expect(component.contactForm.captcha().pristine()).toBe(true)
        expect(component.contactForm.captcha().touched()).toBe(false)
        expect(component.contactModel().author).toBe('')
        expect(component.contactForm.author().pristine()).toBe(true)
        expect(component.contactForm.author().touched()).toBe(false)
    })

    it('author form field should be disabled', () => {
        expect(component.contactForm.author().disabled()).toBe(true)
    })

    it('should be compulsory to provide feedback', () => {
        component.contactModel.update((model) => ({ ...model, feedback: '' }))
        expect(component.contactForm.feedback().valid()).toBeFalsy()
    })

    it('feedback should not be more than 160 characters', () => {
        let str = ''
        for (let i = 0; i < 161; ++i) {
            str += 'a'
        }
        component.contactModel.update((model) => ({ ...model, feedback: str }))
        expect(component.contactForm.feedback().valid()).toBeFalsy()
        str = str.slice(1)
        component.contactModel.update((model) => ({ ...model, feedback: str }))
        expect(component.contactForm.feedback().valid()).toBe(true)
    })

    it('should be compulsory to answer the captcha', () => {
        component.contactModel.update((model) => ({ ...model, captcha: '' }))
        expect(component.contactForm.captcha().valid()).toBeFalsy()
        component.contactModel.update((model) => ({ ...model, captcha: '1' }))
        expect(component.contactForm.captcha().valid()).toBe(true)
    })

    it('should store the captcha and the captchaId on getting new captcha', () => {
        captchaService.getCaptcha.mockReturnValue(of({ captcha: 'captcha', captchaId: 2 }))
        component.getNewCaptcha()
        expect(component.captcha).toBe('captcha')
        expect(component.captchaId).toBe(2)
    })

    it('should hold the user id of the currently logged in user', () => {
        userService.whoAmI.mockReturnValue(of({ id: 42 }))
        component.ngOnInit()
        expect(component.contactModel().userId).toBe(42)
    })

    it('should hold no user id if current user is not logged in', () => {
        vi.spyOn(console, 'log').mockImplementation(() => {})
        userService.whoAmI.mockReturnValue(throwError('Error'))
        component.ngOnInit()
        expect(component.contactModel().userId).toBeUndefined()
    })

    it('should miss feedback object if retrieving currently logged in user fails', () => {
        vi.spyOn(console, 'log').mockImplementation(() => {})
        userService.whoAmI.mockReturnValue(throwError('Error'))
        component.ngOnInit()
        expect(component.feedback).toBeUndefined()
    })

    it('should log the error if retrieving currently logged in user fails', () => {
        userService.whoAmI.mockReturnValue(throwError('Error'))
        console.log = vi.fn()
        component.ngOnInit()
        expect(console.log).toHaveBeenCalledWith('Error')
    })

    it('should hold the anonymized email of the currently logged in user', () => {
        userService.whoAmI.mockReturnValue(of({ email: 'xxxx@x.xx' }))
        component.ngOnInit()
        expect(component.contactModel().author).toBe('***x@x.xx')
    })

    it('should hold anonymous placeholder for email if current user is not logged in', () => {
        userService.whoAmI.mockReturnValue(of({ user: {} }))
        component.ngOnInit()
        expect(component.contactModel().author).toBe('anonymous')
    })

    it('should populate the feedback object and send it via the feedback service on saving', () => {
        component.captchaId = 2
        component.contactModel.update((model) => ({
            ...model,
            captcha: '2',
            feedback: 'feedback',
            userId: '2',
            author: 'anonymous'
        }))
        component.rating = 5
        component.save()
        expect(feedbackService.save).toHaveBeenCalledWith({ captchaId: 2, captcha: '2', comment: 'feedback (anonymous)', rating: 5, UserId: '2' })
    })

    it('should display thank-you message and reset feedback form on saving feedback', () => {
        feedbackService.save.mockReturnValue(of({ rating: 4 }))
        vi.spyOn(component, 'resetForm')
        vi.spyOn(component, 'ngOnInit')
        component.save()
        expect(snackBar.open).toHaveBeenCalled()
        expect(component.ngOnInit).toHaveBeenCalled()
        expect(component.resetForm).toHaveBeenCalled()
    })

    it('should display 5-star thank-you message and reset feedback form on saving 5-star feedback', () => {
        feedbackService.save.mockReturnValue(of({ rating: 5 }))
        vi.spyOn(component, 'resetForm')
        vi.spyOn(component, 'ngOnInit')
        component.save()
        expect(snackBar.open).toHaveBeenCalled()
        expect(component.ngOnInit).toHaveBeenCalled()
        expect(component.resetForm).toHaveBeenCalled()
    })

    it('should clear the form display error if saving feedback fails', () => {
        feedbackService.save.mockReturnValue(throwError({ error: 'Error' }))
        vi.spyOn(component, 'resetCaptcha')
        component.save()
        expect(snackBar.open).toHaveBeenCalled()
        expect(component.resetCaptcha).toHaveBeenCalled()
    })

    it('should clear the feedback object if saving feedback fails', () => {
        feedbackService.save.mockReturnValue(throwError({ error: 'Error' }))
        component.save()
        expect(component.feedback).toEqual({})
    })

    describe('template rendering', () => {
        it('should render the customer feedback heading, comment textarea and submit button', () => {
            const compiled: HTMLElement = fixture.nativeElement
            expect(compiled.querySelector('h1')).toBeTruthy()
            expect(compiled.querySelector('textarea#comment')).toBeTruthy()
            expect(compiled.querySelector('button#submitButton')).toBeTruthy()
        })

        it('should render the captcha challenge and captcha answer input', () => {
            component.captcha = '1+1'
            fixture.detectChanges()
            const compiled: HTMLElement = fixture.nativeElement
            expect(compiled.querySelector('code#captcha')?.textContent).toContain('1+1')
            expect(compiled.querySelector('input#captchaControl')).toBeTruthy()
        })

        it('should keep the submit button disabled while the form is invalid or rating is missing', () => {
            const compiled: HTMLElement = fixture.nativeElement
            const submit = compiled.querySelector('button#submitButton') as HTMLButtonElement
            expect(submit.disabled).toBe(true)
        })

        it('should not display error messages or render fields as invalid after submitting feedback', () => {
            component.contactModel.update((model) => ({
                ...model,
                author: 'anonymous',
                feedback: 'Great shop!',
                captcha: '42'
            }))
            component.rating = 5
            fixture.detectChanges()

            const form = fixture.nativeElement.querySelector('form') as HTMLFormElement
            form.dispatchEvent(new Event('submit'))
            fixture.detectChanges()

            const compiled: HTMLElement = fixture.nativeElement
            expect(compiled.querySelector('mat-error')).toBeNull()
            const commentField = compiled.querySelector('textarea#comment')
            expect(commentField?.getAttribute('aria-invalid')).not.toBe('true')
            const captchaField = compiled.querySelector('input#captchaControl')
            expect(captchaField?.getAttribute('aria-invalid')).not.toBe('true')
        })
    })
})
