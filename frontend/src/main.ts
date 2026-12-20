/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { enableProdMode, importProvidersFrom, provideZoneChangeDetection } from '@angular/core'

import { environment } from './environments/environment'
import { App } from './app/app'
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
import { Routing } from './app/app.routes'
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser'
import { PhotoWallData } from './app/features/photo-wall/photo-wall-data'
import { Delivery } from './app/core/services/delivery'
import { OrderHistoryData } from './app/core/services/order-history-data'
import { WalletData } from './app/core/services/wallet-data'
import { Quantity } from './app/core/services/quantity'
import { AddressData } from './app/core/services/address-data'
import { Keys } from './app/core/services/keys'
import { ImageCaptcha } from './app/features/privacy-security/image-captcha'
import { PaymentData } from './app/core/services/payment-data'
import { AdminGuard, LoginGuard, AccountingGuard, DeluxeGuard } from './app/app-guard'
import { CookieService, CookieModule } from 'ngy-cookie'
import { ChallengeData } from './app/core/services/challenge-data'
import { BasketData } from './app/core/services/basket-data'
import { RecycleData } from './app/features/recycle/recycle-data'
import { TrackOrder } from './app/core/services/track-order'
import { ComplaintData } from './app/features/complaint/complaint-data'
import { ProductReview } from './app/features/product/product-review'
import { WindowRef } from './app/core/services/window-ref'
import { Feedback } from './app/core/services/feedback'
import { Captcha } from './app/features/contact/captcha'
import { SecurityAnswer } from './app/features/register/security-answer'
import { User } from './app/core/services/user'
import { DataSubject } from './app/features/privacy-security/data-subject'
import { SecurityQuestionData } from './app/core/services/security-question-data'
import { AdministrationData } from './app/features/app-shell/administration-data'
import { Configuration } from './app/core/services/configuration'
import { ProductData } from './app/core/services/product-data'
import { RequestInterceptor } from './app/core/interceptors/request-interceptor'
import { HTTP_INTERCEPTORS, withInterceptorsFromDi, provideHttpClient } from '@angular/common/http'

if (environment.production) {
    enableProdMode()
}

bootstrapApplication(App, {
    providers: [
        provideZoneChangeDetection(),
        importProvidersFrom(BrowserModule, Routing, TranslateModule.forRoot(), CookieModule.forRoot(), ReactiveFormsModule, FileUploadModule, MatToolbarModule, MatIconModule, FormsModule, MatFormFieldModule, MatSelectModule, MatButtonModule, MatSidenavModule, MatRippleModule, MatTableModule, MatPaginatorModule, MatCardModule, MatInputModule, MatCheckboxModule, MatDialogModule, MatDividerModule, MatNativeDateModule, MatExpansionModule, MatProgressBarModule, MatTooltipModule, MatMenuModule, MatListModule, MatButtonToggleModule, LayoutModule, MatGridListModule, MatBadgeModule, MatRadioModule, MatSnackBarModule, MatSliderModule, MatTabsModule, MatSlideToggleModule, MatChipsModule, MatAutocompleteModule),
        {
            provide: HTTP_INTERCEPTORS,
            useClass: RequestInterceptor,
            multi: true
        },
        ProductData,
        Configuration,
        AdministrationData,
        SecurityQuestionData,
        DataSubject,
        User,
        SecurityAnswer,
        Captcha,
        Feedback,
        WindowRef,
        ProductReview,
        ComplaintData,
        TrackOrder,
        RecycleData,
        BasketData,
        ChallengeData,
        CookieService,
        AdminGuard,
        LoginGuard,
        PaymentData,
        AccountingGuard,
        DeluxeGuard,
        ImageCaptcha,
        Keys,
        AddressData,
        Quantity,
        WalletData,
        OrderHistoryData,
        Delivery,
        PhotoWallData,
        provideHttpClient(withInterceptorsFromDi()),
        provideTranslateService({
          loader: provideTranslateHttpLoader({
            prefix: '/assets/i18n/',
            suffix: '.json'
          }),
          fallbackLang: 'en'
        })
    ]
})
    .catch((err: Error) => console.log(err))
