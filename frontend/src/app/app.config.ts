/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type ApplicationConfig, importProvidersFrom, provideZoneChangeDetection } from '@angular/core'
import { provideRouter, withHashLocation } from '@angular/router'
import { BrowserModule } from '@angular/platform-browser'
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'
import { MatAutocompleteModule } from '@angular/material/autocomplete'
import { MatChipsModule } from '@angular/material/chips'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { MatTabsModule } from '@angular/material/tabs'
import { MatSliderModule } from '@angular/material/slider'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { MatRadioModule } from '@angular/material/radio'
import { MatBadgeModule } from '@angular/material/badge'
import { MatGridListModule } from '@angular/material/grid-list'
import { LayoutModule } from '@angular/cdk/layout'
import { MatButtonToggleModule } from '@angular/material/button-toggle'
import { MatListModule } from '@angular/material/list'
import { MatMenuModule } from '@angular/material/menu'
import { MatTooltipModule } from '@angular/material/tooltip'
import { MatProgressBarModule } from '@angular/material/progress-bar'
import { MatExpansionModule } from '@angular/material/expansion'
import { MatDividerModule } from '@angular/material/divider'
import { MatDialogModule } from '@angular/material/dialog'
import { MatCheckboxModule } from '@angular/material/checkbox'
import { MatInputModule } from '@angular/material/input'
import { MatCardModule } from '@angular/material/card'
import { MatPaginatorModule } from '@angular/material/paginator'
import { MatTableModule } from '@angular/material/table'
import { MatRippleModule, MatNativeDateModule } from '@angular/material/core'
import { MatSidenavModule } from '@angular/material/sidenav'
import { MatButtonModule } from '@angular/material/button'
import { MatSelectModule } from '@angular/material/select'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatToolbarModule } from '@angular/material/toolbar'
import { FileUploadModule } from 'ng2-file-upload'
import { ReactiveFormsModule, FormsModule } from '@angular/forms'

import { TranslateModule, provideTranslateService } from '@ngx-translate/core'
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader'
import { routes } from './app.routes'
import { PhotoWallService } from './features/photo-wall/services/photo-wall.service'
import { DeliveryService } from './shared/services/delivery.service'
import { OrderHistoryService } from './shared/services/order-history.service'
import { WalletService } from './shared/services/wallet.service'
import { QuantityService } from './shared/services/quantity.service'
import { AddressService } from './shared/services/address.service'
import { KeysService } from './shared/services/keys.service'
import { ImageCaptchaService } from './features/privacy-security/services/image-captcha.service'
import { PaymentService } from './shared/services/payment.service'
import { AdminGuard, LoginGuard, AccountingGuard, DeluxeGuard } from './app-guard'
import { CookieService, CookieModule } from 'ngy-cookie'
import { ChallengeService } from './shared/services/challenge.service'
import { BasketService } from './shared/services/basket.service'
import { RecycleService } from './features/recycle/services/recycle.service'
import { TrackOrderService } from './shared/services/track-order.service'
import { ComplaintService } from './features/complaint/services/complaint.service'
import { ProductReviewService } from './features/product/services/product-review.service'
import { WindowRefService } from './shared/services/window-ref.service'
import { FeedbackService } from './shared/services/feedback.service'
import { CaptchaService } from './features/contact/services/captcha.service'
import { SecurityAnswerService } from './features/register/services/security-answer.service'
import { UserService } from './shared/services/user.service'
import { DataSubjectService } from './features/privacy-security/services/data-subject.service'
import { SecurityQuestionService } from './shared/services/security-question.service'
import { AdministrationService } from './shared/services/administration.service'
import { ConfigurationService } from './shared/services/configuration.service'
import { ProductService } from './shared/services/product.service'
import { RequestInterceptor } from './core/interceptors/request-interceptor'

export const appConfig: ApplicationConfig = {
    providers: [
        provideZoneChangeDetection(),
        provideRouter(routes, withHashLocation()),
        importProvidersFrom(BrowserModule, TranslateModule.forRoot(), CookieModule.forRoot(), ReactiveFormsModule, FileUploadModule, MatToolbarModule, MatIconModule, FormsModule, MatFormFieldModule, MatSelectModule, MatButtonModule, MatSidenavModule, MatRippleModule, MatTableModule, MatPaginatorModule, MatCardModule, MatInputModule, MatCheckboxModule, MatDialogModule, MatDividerModule, MatNativeDateModule, MatExpansionModule, MatProgressBarModule, MatTooltipModule, MatMenuModule, MatListModule, MatButtonToggleModule, LayoutModule, MatGridListModule, MatBadgeModule, MatRadioModule, MatSnackBarModule, MatSliderModule, MatTabsModule, MatSlideToggleModule, MatChipsModule, MatAutocompleteModule),
        {
            provide: HTTP_INTERCEPTORS,
            useClass: RequestInterceptor,
            multi: true
        },
        ProductService,
        ConfigurationService,
        AdministrationService,
        SecurityQuestionService,
        DataSubjectService,
        UserService,
        SecurityAnswerService,
        CaptchaService,
        FeedbackService,
        WindowRefService,
        ProductReviewService,
        ComplaintService,
        TrackOrderService,
        RecycleService,
        BasketService,
        ChallengeService,
        CookieService,
        AdminGuard,
        LoginGuard,
        PaymentService,
        AccountingGuard,
        DeluxeGuard,
        ImageCaptchaService,
        KeysService,
        AddressService,
        QuantityService,
        WalletService,
        OrderHistoryService,
        DeliveryService,
        PhotoWallService,
        provideHttpClient(withInterceptorsFromDi()),
        provideTranslateService({
          loader: provideTranslateHttpLoader({
            prefix: '/assets/i18n/',
            suffix: '.json'
          }),
          fallbackLang: 'en'
        })
    ]
}
