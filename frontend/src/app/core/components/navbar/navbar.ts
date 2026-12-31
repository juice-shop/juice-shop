/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, EventEmitter, NgZone, type OnInit, Output, inject, ChangeDetectionStrategy } from '@angular/core'
import { environment } from '../../../../environments/environment'
import { ChallengeService } from '../../../shared/services/challenge.service'
import { UserService } from '../../../shared/services/user.service'
import { AdministrationService } from '../../../shared/services/administration.service'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { CookieService } from 'ngy-cookie'
import { TranslateService, TranslateModule } from '@ngx-translate/core'
import { Router, RouterLink } from '@angular/router'
import { SocketIoService } from '../../../shared/services/socket-io.service'
import { LanguagesService } from '../../../shared/services/languages.service'
import { MatSnackBar } from '@angular/material/snack-bar'
import { BasketService } from '../../../shared/services/basket.service'
import { WindowRefService } from '../../../shared/services/window-ref.service'
import { FormsModule } from '@angular/forms'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatInputModule } from '@angular/material/input'

import {
  faBomb,
  faComment,
  faInfoCircle,
  faLanguage,
  faMapMarker,
  faRecycle,
  faSearch,
  faShoppingCart,
  faSignInAlt,
  faSignOutAlt,
  faThermometerEmpty,
  faThermometerFull,
  faThermometerHalf,
  faThermometerQuarter,
  faThermometerThreeQuarters,
  faTrophy,
  faUserCircle,
  faUserSecret
} from '@fortawesome/free-solid-svg-icons'
import { faComments } from '@fortawesome/free-regular-svg-icons'
import { faGithub } from '@fortawesome/free-brands-svg-icons'
import { library } from '@fortawesome/fontawesome-svg-core'
import { LoginGuard } from '../../../app-guard'
import { roles } from '../../../roles'
import { MatDivider } from '@angular/material/divider'
import { MatRadioButton } from '@angular/material/radio'

import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu'
import { MatSearchBar } from '../../../shared/components/mat-search-bar/mat-search-bar'

import { MatIconModule } from '@angular/material/icon'
import { MatTooltip } from '@angular/material/tooltip'
import { MatButtonModule } from '@angular/material/button'

import { MatToolbar, MatToolbarRow } from '@angular/material/toolbar'

library.add(faLanguage, faSearch, faSignInAlt, faSignOutAlt, faComment, faBomb, faTrophy, faInfoCircle, faShoppingCart, faUserSecret, faRecycle, faMapMarker, faUserCircle, faGithub, faComments, faThermometerEmpty, faThermometerQuarter, faThermometerHalf, faThermometerThreeQuarters, faThermometerFull)

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-navbar',
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss'],
  imports: [
    MatToolbar,
    MatToolbarRow,
    MatButtonModule,
    MatTooltip,
    MatIconModule,
    RouterLink,
    MatSearchBar,
    MatMenuTrigger,
    MatMenu,
    MatMenuItem,
    MatRadioButton,
    TranslateModule,
    MatDivider,
    MatFormFieldModule,
    MatInputModule,
    FormsModule
  ]
})
export class Navbar implements OnInit {
  private readonly administrationService = inject(AdministrationService)
  private readonly challengeService = inject(ChallengeService)
  private readonly configurationService = inject(ConfigurationService)
  private readonly userService = inject(UserService)
  private readonly ngZone = inject(NgZone)
  private readonly cookieService = inject(CookieService)
  private readonly router = inject(Router)
  private readonly translate = inject(TranslateService)
  private readonly io = inject(SocketIoService)
  private readonly langService = inject(LanguagesService)
  private readonly loginGuard = inject(LoginGuard)
  private readonly snackBar = inject(MatSnackBar)
  private readonly basketService = inject(BasketService)
  private readonly windowRefService = inject(WindowRefService)

  public userEmail = ''
  public languages: any[] = []
  public filteredLanguages: any[] = []
  public languageSearchQuery = ''
  public selectedLanguage = 'placeholder'
  public version = ''
  public applicationName = 'OWASP Juice Shop'
  public showGitHubLink = true
  public logoSrc = 'assets/public/images/JuiceShop_Logo.png'
  public scoreBoardVisible = false
  public shortKeyLang = 'placeholder'
  public itemTotal = 0

  @Output() public sidenavToggle = new EventEmitter()

  ngOnInit (): void {
    this.getLanguages()
    this.basketService.getItemTotal().subscribe(x => (this.itemTotal = x))
    this.basketService.updateNumberOfCartItems()
    this.administrationService.getApplicationVersion().subscribe({
      next: (version: any) => {
        if (version) {

          this.version = `v${version}`
        }
      },
      error: (err) => { console.log(err) }
    })

    this.configurationService.getApplicationConfiguration().subscribe({
      next: (config: any) => {
        if (config?.application?.name) {
          this.applicationName = config.application.name
        }
        if (config?.application) {
          this.showGitHubLink = config.application.showGitHubLinks
        }

        if (config?.application?.logo) {
          let logo: string = config.application.logo

          if (logo.substring(0, 4) === 'http') {
            logo = decodeURIComponent(logo.substring(logo.lastIndexOf('/') + 1))
          }
          this.logoSrc = 'assets/public/images/' + logo
        }
      },
      error: (err) => { console.log(err) }
    })

    if (localStorage.getItem('token')) {
      this.getUserDetails()
    } else {
      this.userEmail = ''
    }

    this.userService.getLoggedInState().subscribe((isLoggedIn) => {
      if (isLoggedIn) {
        this.getUserDetails()
      } else {
        this.userEmail = ''
        this.basketService.updateNumberOfCartItems()
      }
    })

    this.getScoreBoardStatus()

    this.ngZone.runOutsideAngular(() => {
      this.io.socket().on('challenge solved', (challenge) => {
        if (challenge.key === 'scoreBoardChallenge') {
          this.scoreBoardVisible = true
        }
      })
    })
  }

  filterLanguages (): void {
    if (!this.languageSearchQuery) {
      this.filteredLanguages = [...this.languages]
      return
    }

    const query = this.languageSearchQuery.toLowerCase()
    this.filteredLanguages = this.languages.filter((lang: any) => {
      // Filter by language name
      if (lang.lang.toLowerCase().includes(query)) {
        return true
      }

      // Filter by language key (e.g., 'en', 'fr', 'hi')
      if (lang.key.toLowerCase().includes(query)) {
        return true
      }

      // Filter by any additional language properties if needed
      if (lang.shortKey?.toLowerCase()?.includes(query)) {
        return true
      }

      return false
    })
  }

  checkLanguage () {
    if (this.cookieService.get('language')) {
      const langKey = this.cookieService.get('language')
      this.translate.use(langKey)
      this.selectedLanguage = this.languages.find((y: { key: string }) => y.key === langKey)
      this.shortKeyLang = this.languages.find((y: { key: string }) => y.key === langKey).shortKey
    } else {
      this.changeLanguage('en')
      this.selectedLanguage = this.languages.find((y: { key: string }) => y.key === 'en')
      this.shortKeyLang = this.languages.find((y: { key: string }) => y.key === 'en').shortKey
    }
  }

  search (value: string) {
    if (value) {
      const queryParams = { queryParams: { q: value } }
      this.ngZone.run(async () => await this.router.navigate(['/search'], queryParams))
    } else {
      this.ngZone.run(async () => await this.router.navigate(['/search']))
    }
  }

  getUserDetails () {
    this.userService.whoAmI().subscribe({
      next: (user: any) => {
        this.userEmail = user.email
      },
      error: (err) => { console.log(err) }
    })
  }

  isLoggedIn () {
    return localStorage.getItem('token')
  }

  logout () {
    this.userService.saveLastLoginIp().subscribe({ next: () => { this.noop() }, error: (err) => { console.log(err) } })
    localStorage.removeItem('token')
    this.cookieService.remove('token')
    sessionStorage.removeItem('bid')
    sessionStorage.removeItem('itemTotal')
    sessionStorage.removeItem('guestBasket')
    this.userService.isLoggedIn.next(false)
    this.ngZone.run(async () => await this.router.navigate(['/']))
  }

  changeLanguage (langKey: string) {
    this.translate.use(langKey)
    const expires = new Date()
    expires.setFullYear(expires.getFullYear() + 1)
    this.cookieService.put('language', langKey, { expires })
    if (this.languages.find((y: { key: string }) => y.key === langKey)) {
      const language = this.languages.find((y: { key: string }) => y.key === langKey)
      this.shortKeyLang = language.shortKey

      const snackBarRef = this.snackBar.open(`Language has been changed to ${language.lang}`, 'Force page reload', {
        duration: 5000,
        panelClass: ['mat-body']
      })
      snackBarRef.onAction().subscribe(() => {
        this.windowRefService.nativeWindow.location.reload()
      })
    }
  }

  getScoreBoardStatus () {
    this.challengeService.find({ name: 'Score Board' }).subscribe({
      next: (challenges: any) => {
        this.ngZone.run(() => {
          this.scoreBoardVisible = challenges[0].solved
        })
      },
      error: (err) => { console.log(err) }
    })
  }

  goToProfilePage () {
    window.location.replace(environment.hostServer + '/profile')
  }

  goToDataErasurePage () {
    window.location.replace(environment.hostServer + '/dataerasure')
  }

  onToggleSidenav = () => {
    this.sidenavToggle.emit()
  }


  noop () { }

  getLanguages () {
    this.langService.getLanguages().subscribe((res: any[]) => {
      this.languages = res
      this.filteredLanguages = Array.isArray(res) ? [...res] : []
      this.checkLanguage()
    })
  }

  isAccounting () {
    const payload = this.loginGuard.tokenDecode()
    return payload?.data && payload.data.role === roles.accounting
  }
}
