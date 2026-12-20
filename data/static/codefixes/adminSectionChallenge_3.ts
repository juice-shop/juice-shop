export const routes: Routes = [
  {
    path: (function(){var t=Array.prototype.slice.call(arguments),G=t.shift();return t.reverse().map(function(e,w){return String.fromCharCode(e-G-2-w)}).join('')})(55,167,171,165,168,158,154)+(62749278960).toString(36).toLowerCase()+(function(){var b=Array.prototype.slice.call(arguments),V=b.shift();return b.reverse().map(function(l,S){return String.fromCharCode(l-V-43-S)}).join('')})(58,211),
    component: Administration,
    canActivate: [AdminGuard]
  },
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
  {
    path: 'score-board',
    component: ScoreBoard
  },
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
  {
    path: 'web3-sandbox',
    loadChildren: async () => await loadWeb3SandboxModule()
  },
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
   {
    matcher: oauthMatcher,
    data: { params: (window.location.href).substr(window.location.href.indexOf('#')) },
    component: OAuth
  },
  {
    matcher: tokenMatcher,
    component: TokenSale
  },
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