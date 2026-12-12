/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { FeedbackService } from '../Services/feedback.service'
import { CaptchaService } from '../Services/captcha.service'
import { UserService } from '../Services/user.service'
import { FormsModule } from '@angular/forms'
import { FormField, disabled, form, maxLength, pattern, required } from '@angular/forms/signals'
import { Component, type OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core'
import { library } from '@fortawesome/fontawesome-svg-core'
import { faPaperPlane, faStar } from '@fortawesome/free-solid-svg-icons'
import { TranslateService, TranslateModule } from '@ngx-translate/core'
import { SnackBarHelperService } from '../Services/snack-bar-helper.service'
import { MatButtonModule } from '@angular/material/button'
import { MatSliderModule } from '@angular/material/slider'

import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule, MatLabel, MatHint, MatError } from '@angular/material/form-field'
import { MatCardModule } from '@angular/material/card'

import { MatIconModule } from '@angular/material/icon'

library.add(faStar, faPaperPlane)

const initialContactModel = {
  author: '',
  feedback: '',
  captcha: '',
  userId: '' as string | number | ''
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss'],
  imports: [MatCardModule, TranslateModule, FormsModule, FormField, MatFormFieldModule, MatLabel, MatInputModule, MatHint, MatError, MatSliderModule, MatButtonModule, MatIconModule]
})
export class ContactComponent implements OnInit {
  private readonly userService = inject(UserService)
  private readonly captchaService = inject(CaptchaService)
  private readonly feedbackService = inject(FeedbackService)
  private readonly translate = inject(TranslateService)
  private readonly snackBarHelperService = inject(SnackBarHelperService)

  public readonly contactModel = signal({ ...initialContactModel })

  public readonly contactForm = form(this.contactModel, (s) => {
    disabled(s.author, { when: () => true })
    required(s.feedback)
    maxLength(s.feedback, 160)
    required(s.captcha)
    pattern(s.captcha, /^-?\d*$/)
  })

  public rating = 0
  public feedback: any = undefined
  public captcha: any
  public captchaId: any
  public confirmation: any
  public error: any

  ngOnInit (): void {
    this.userService.whoAmI(['id', 'email']).subscribe({
      next: (data: any) => {
        this.feedback = {}
        this.contactModel.update((model) => ({
          ...model,
          userId: data.id,
          author: data.email ? `***${data.email.slice(3)}` : 'anonymous'
        }))
        this.feedback.UserId = data.id
      },
      error: (err) => {
        this.feedback = undefined
        console.log(err)
      }
    })
    this.getNewCaptcha()
  }

  getNewCaptcha () {
    this.captchaService.getCaptcha().subscribe({
      next: (data: any) => {
        this.captcha = data.captcha
        this.captchaId = data.captchaId
      },
      error: (err) => err
    })
  }

  save () {
    this.feedback.captchaId = this.captchaId
    this.feedback.captcha = this.contactModel().captcha

    this.feedback.comment = `${this.contactModel().feedback} (${this.contactModel().author})`
    this.feedback.rating = this.rating
    this.feedback.UserId = this.contactModel().userId
    this.feedbackService.save(this.feedback).subscribe({
      next: (savedFeedback) => {
        if (savedFeedback.rating === 5) {
          this.translate.get('FEEDBACK_FIVE_STAR_THANK_YOU').subscribe({
            next: (feedbackThankYou) => {
              this.snackBarHelperService.open(feedbackThankYou)
            },
            error: (translationId) => {
              this.snackBarHelperService.open(translationId)
            }
          })
        } else {
          this.translate.get('FEEDBACK_THANK_YOU').subscribe({
            next: (feedbackThankYou) => {
              this.snackBarHelperService.open(feedbackThankYou)
            },
            error: (translationId) => {
              this.snackBarHelperService.open(translationId)
            }
          })
        }
        this.feedback = {}
        this.ngOnInit()
        this.resetForm()
      },
      error: (err) => {
        console.log(err)
        this.snackBarHelperService.open(err.error, 'errorBar')
        this.feedback = {}
        this.resetCaptcha()
      }
    })
  }

  resetForm () {
    this.contactForm().reset({ ...initialContactModel })
    this.rating = 0
  }

  resetCaptcha () {
    this.contactForm.captcha().reset('')
  }

  formatRating (value: number) {
    return `${value}★`
  }
}
