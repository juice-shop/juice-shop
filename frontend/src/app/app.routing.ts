/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

/* eslint-disable @typescript-eslint/no-unused-vars */
import { TokenSale } from './pages/token-sale/token-sale'
import { OAuth } from './pages/oauth/oauth'
import { Basket } from './pages/basket/basket'
import { TrackResult } from './pages/track-result/track-result'
import { Contact } from './pages/contact/contact'
import { Register } from './pages/register/register'
import { ForgotPassword } from './pages/forgot-password/forgot-password'
import { SearchResult } from './pages/search-result/search-result'
import { Login } from './pages/login/login'
import { Administration } from './pages/administration/administration'
import { ChangePassword } from './change-password/change-password'
import { Complaint } from './pages/complaint/complaint'
import { RouterModule, type Routes, type UrlMatchResult, type UrlSegment } from '@angular/router'
import { TwoFactorAuthEnter } from './pages/two-factor-auth-enter/two-factor-auth-enter'
import { Forbidden } from './pages/forbidden/forbidden'
import { PrivacySecurity } from './pages/privacy-security/privacy-security'
import { TwoFactorAuth } from './two-factor-auth/two-factor-auth'
import { ManagePasskeys } from './manage-passkeys/manage-passkeys'
import { DataExport } from './data-export/data-export'
import { LastLoginIp } from './last-login-ip/last-login-ip'
import { PrivacyPolicy } from './privacy-policy/privacy-policy'
import { AddressCreate } from './pages/address-create/address-create'
import { AddressSelect } from './pages/address-select/address-select'
import { SavedAddress } from './pages/saved-address/saved-address'
import { Payment } from './pages/payment/payment'
import { SavedPaymentMethods } from './pages/saved-payment-methods/saved-payment-methods'
import { Accounting } from './pages/accounting/accounting'
import { OrderCompletion } from './pages/order-completion/order-completion'
import { OrderSummary } from './pages/order-summary/order-summary'
import { Wallet } from './pages/wallet/wallet'
import { OrderHistory } from './pages/order-history/order-history'
import { DeliveryMethod } from './pages/delivery-method/delivery-method'
import { PhotoWall } from './pages/photo-wall/photo-wall'
import { DeluxeUser } from './pages/deluxe-user/deluxe-user'
import { AccountingGuard, AdminGuard, LoginGuard } from './app.guard'
import { NFTUnlock } from './pages/nft-unlock/nft-unlock'
import { ScoreBoard } from './pages/score-board/score-board'
import { Chatbot } from './pages/chatbot/chatbot'
import { ChatWelcome } from './pages/chatbot/chat-welcome/chat-welcome'
import { ChatConversation } from './pages/chatbot/chat-conversation/chat-conversation'

const loadFaucetModule = async () => {
  const module = await import('./pages/faucet/faucet.module')
  return module.FaucetModule
}
const loadWeb3WalletModule = async () => {
  const module = await import('./pages/wallet-web3/wallet-web3.module')
  return module.WalletWeb3Module
}

const loadWeb3SandboxModule = async () => {
  const module = await import('./pages/web3-sandbox/web3-sandbox.module')
  return module.Web3SandboxModule
}

const loadCodingChallenge = async () => {
  const module = await import('./pages/coding-challenge/coding-challenge')
  return module.CodingChallenge
}

const loadRecycleComponent = async () => {
  const module = await import('./pages/recycle/recycle')
  return module.Recycle
}

const loadAboutComponent = async () => {
  const module = await import('./pages/about/about')
  return module.About
}

const loadProductPage = async () => {
  const module = await import('./pages/product/product')
  return module.Product
}

// vuln-code-snippet start adminSectionChallenge scoreBoardChallenge web3SandboxChallenge
const routes: Routes = [
  { // vuln-code-snippet neutral-line adminSectionChallenge
    path: 'administration', // vuln-code-snippet vuln-line adminSectionChallenge
    component: Administration, // vuln-code-snippet neutral-line adminSectionChallenge
    canActivate: [AdminGuard] // vuln-code-snippet neutral-line adminSectionChallenge
  }, // vuln-code-snippet neutral-line adminSectionChallenge
  {
    path: 'accounting',
    component: Accounting,
    canActivate: [AccountingGuard]
  },
  {
    path: 'about',
    loadComponent: async () => await loadAboutComponent()
  },
  {
    path: 'address/select',
    component: AddressSelect,
    canActivate: [LoginGuard]
  },
  {
    path: 'address/saved',
    component: SavedAddress,
    canActivate: [LoginGuard]
  },
  {
    path: 'address/create',
    component: AddressCreate,
    canActivate: [LoginGuard]
  },
  {
    path: 'address/edit/:addressId',
    component: AddressCreate,
    canActivate: [LoginGuard]
  },
  {
    path: 'delivery-method',
    component: DeliveryMethod
  },
  {
    path: 'deluxe-membership',
    component: DeluxeUser,
    canActivate: [LoginGuard]
  },
  {
    path: 'saved-payment-methods',
    component: SavedPaymentMethods
  },
  {
    path: 'basket',
    component: Basket
  },
  {
    path: 'order-completion/:id',
    component: OrderCompletion
  },
  {
    path: 'product/:id',
    loadComponent: async () => await loadProductPage()
  },
  {
    path: 'contact',
    component: Contact
  },
  {
    path: 'photo-wall',
    component: PhotoWall
  },
  {
    path: 'complain',
    component: Complaint
  },
  {
    path: 'order-summary',
    component: OrderSummary
  },
  {
    path: 'order-history',
    component: OrderHistory
  },
  {
    path: 'payment/:entity',
    component: Payment
  },
  {
    path: 'wallet',
    component: Wallet
  },
  {
    path: 'login',
    component: Login
  },
  {
    path: 'forgot-password',
    component: ForgotPassword
  },
  {
    path: 'recycle',
    loadComponent: async () => await loadRecycleComponent()
  },
  {
    path: 'register',
    component: Register
  },
  {
    path: 'search',
    component: SearchResult
  },
  {
    path: 'hacking-instructor',
    component: SearchResult
  },
  { // vuln-code-snippet neutral-line scoreBoardChallenge
    path: 'score-board', // vuln-code-snippet vuln-line scoreBoardChallenge
    component: ScoreBoard // vuln-code-snippet neutral-line scoreBoardChallenge
  }, // vuln-code-snippet neutral-line scoreBoardChallenge
  {
    path: 'track-result',
    component: TrackResult
  },
  {
    path: 'track-result/new',
    component: TrackResult,
    data: {
      type: 'new'
    }
  },
  {
    path: '2fa/enter',
    component: TwoFactorAuthEnter
  },
  {
    path: 'privacy-security',
    component: PrivacySecurity,
    children: [
      {
        path: 'privacy-policy',
        component: PrivacyPolicy
      },
      {
        path: 'change-password',
        component: ChangePassword
      },
      {
        path: 'two-factor-authentication',
        component: TwoFactorAuth
      },
      {
        path: 'passkeys',
        component: ManagePasskeys,
        canActivate: [LoginGuard]
      },
      {
        path: 'data-export',
        component: DataExport
      },
      {
        path: 'last-login-ip',
        component: LastLoginIp
      }
    ]
  },
  {
    path: 'juicy-nft',
    component: NFTUnlock
  },
  {
    path: 'wallet-web3',
    loadChildren: async () => await loadWeb3WalletModule()
  },
  { // vuln-code-snippet neutral-line web3SandboxChallenge
    path: 'web3-sandbox', // vuln-code-snippet vuln-line web3SandboxChallenge
    loadChildren: async () => await loadWeb3SandboxModule() // vuln-code-snippet neutral-line web3SandboxChallenge
  }, // vuln-code-snippet neutral-line web3SandboxChallenge
  {
    path: 'chatbot',
    component: Chatbot,
    children: [
      { path: '', component: ChatWelcome },
      { path: 'conversation/:id', component: ChatConversation }
    ]
  },
  {
    path: 'bee-haven',
    loadChildren: async () => await loadFaucetModule()
  },
  // vuln-code-snippet start tokenSaleChallenge
  {
    matcher: oauthMatcher,
    data: { params: (window.location.href).substr(window.location.href.indexOf('#')) },
    component: OAuth
  },
  { // vuln-code-snippet neutral-line tokenSaleChallenge
    matcher: tokenMatcher, // vuln-code-snippet vuln-line tokenSaleChallenge
    component: TokenSale // vuln-code-snippet neutral-line tokenSaleChallenge
  }, // vuln-code-snippet neutral-line tokenSaleChallenge
  {
    path: 'coding-challenge/:challengeKey',
    loadComponent: async () => await loadCodingChallenge()
  },
  {
    path: '403',
    component: Forbidden
  },
  {
    path: '**',
    component: SearchResult
  }
]
// vuln-code-snippet end adminSectionChallenge scoreBoardChallenge web3SandboxChallenge

export const Routing = RouterModule.forRoot(routes, { useHash: true })

export function oauthMatcher (url: UrlSegment[]): UrlMatchResult {
  if (url.length === 0) {
    return null as unknown as UrlMatchResult
  }
  const path = window.location.href
  if (path.includes('#access_token=')) {
    return ({ consumed: url })
  }

  return null as unknown as UrlMatchResult
}

export function tokenMatcher (url: UrlSegment[]): UrlMatchResult { // vuln-code-snippet neutral-line tokenSaleChallenge
  if (url.length === 0) { // vuln-code-snippet neutral-line tokenSaleChallenge
    return null as unknown as UrlMatchResult // vuln-code-snippet neutral-line tokenSaleChallenge
  } // vuln-code-snippet neutral-line tokenSaleChallenge
 // vuln-code-snippet neutral-line tokenSaleChallenge
  const path = url[0].toString() // vuln-code-snippet neutral-line tokenSaleChallenge

  if (path.match((token1(25, 184, 174, 179, 182, 186) + (36669).toString(36).toLowerCase() + token2(13, 144, 87, 152, 139, 144, 83, 138) + (10).toString(36).toLowerCase()))) { // vuln-code-snippet vuln-line tokenSaleChallenge
    return ({ consumed: url }) // vuln-code-snippet neutral-line tokenSaleChallenge
  } // vuln-code-snippet neutral-line tokenSaleChallenge
 // vuln-code-snippet neutral-line tokenSaleChallenge
  return null as unknown as UrlMatchResult // vuln-code-snippet neutral-line tokenSaleChallenge
} // vuln-code-snippet neutral-line tokenSaleChallenge

export function token1 (...args: number[]) { // vuln-code-snippet neutral-line tokenSaleChallenge
  const L = Array.prototype.slice.call(args) // vuln-code-snippet neutral-line tokenSaleChallenge
  const D = L.shift() // vuln-code-snippet neutral-line tokenSaleChallenge
  return L.reverse().map(function (C, A) { // vuln-code-snippet neutral-line tokenSaleChallenge
    return String.fromCharCode(C - D - 45 - A) // vuln-code-snippet neutral-line tokenSaleChallenge
  }).join('') // vuln-code-snippet neutral-line tokenSaleChallenge
} // vuln-code-snippet neutral-line tokenSaleChallenge

export function token2 (...args: number[]) { // vuln-code-snippet neutral-line tokenSaleChallenge
  const T = Array.prototype.slice.call(arguments) // vuln-code-snippet neutral-line tokenSaleChallenge
  const M = T.shift() // vuln-code-snippet neutral-line tokenSaleChallenge
  return T.reverse().map(function (m, H) { // vuln-code-snippet neutral-line tokenSaleChallenge
    return String.fromCharCode(m - M - 24 - H) // vuln-code-snippet neutral-line tokenSaleChallenge
  }).join('') // vuln-code-snippet neutral-line tokenSaleChallenge
} // vuln-code-snippet neutral-line tokenSaleChallenge
// vuln-code-snippet end tokenSaleChallenge
