/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, NgZone, type OnInit, inject, ChangeDetectionStrategy } from '@angular/core'
import { AddressService } from '../../shared/services/address.service'
import { PaymentService } from '../../shared/services/payment.service'
import { BasketService } from '../../shared/services/basket.service'
import { Router } from '@angular/router'
import { DeliveryService } from '../../shared/services/delivery.service'
import { SnackBarHelperService } from '../../shared/services/snack-bar-helper.service'
import { MatIconModule } from '@angular/material/icon'
import { MatButtonModule } from '@angular/material/button'
import { PurchaseBasket } from '../basket/components/purchase-basket/purchase-basket'
import { TranslateModule } from '@ngx-translate/core'

import { MatCardModule } from '@angular/material/card'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-order-summary',
  templateUrl: './order-summary.html',
  styleUrls: ['./order-summary.scss'],
  imports: [MatCardModule, TranslateModule, PurchaseBasket, MatButtonModule, MatIconModule]
})
export class OrderSummary implements OnInit {
  private readonly router = inject(Router)
  private readonly addressService = inject(AddressService)
  private readonly paymentService = inject(PaymentService)
  private readonly basketService = inject(BasketService)
  private readonly deliveryService = inject(DeliveryService)
  private readonly ngZone = inject(NgZone)
  private readonly snackBarHelperService = inject(SnackBarHelperService)

  public bonus = 0
  public itemTotal = 0
  public deliveryPrice = 0
  public promotionalDiscount = 0
  public address: any
  public paymentMethod: any

  ngOnInit (): void {
    this.deliveryService.getById(sessionStorage.getItem('deliveryMethodId')).subscribe((method) => {
      this.deliveryPrice = method.price
    })

    this.addressService.getById(sessionStorage.getItem('addressId')).subscribe({
      next: (address) => {
        this.address = address
      },
      error: (error) => { console.log(error) }
    })

    if (sessionStorage.getItem('paymentId') !== 'wallet') {
      this.paymentService.getById(sessionStorage.getItem('paymentId')).subscribe({
        next: (card) => {
          card.cardNum = String(card.cardNum).substring(String(card.cardNum).length - 4)
          this.paymentMethod = card
        },
        error: (err) => { console.log(err) }
      })
    } else if (sessionStorage.getItem('paymentId') === 'wallet') {
      this.paymentMethod = 'wallet'
    }
  }

  getMessage (total) {
    this.itemTotal = total[0]
    this.promotionalDiscount = sessionStorage.getItem('couponDiscount') ? (parseFloat(sessionStorage.getItem('couponDiscount')) / 100) * this.itemTotal : 0
    this.bonus = total[1]
  }

  placeOrder () {
    const orderDetails = {
      paymentId: sessionStorage.getItem('paymentId'),
      addressId: sessionStorage.getItem('addressId'),
      deliveryMethodId: sessionStorage.getItem('deliveryMethodId')
    }
    this.basketService.checkout(Number(sessionStorage.getItem('bid')), btoa(sessionStorage.getItem('couponDetails')), orderDetails).subscribe({
      next: (orderConfirmationId) => {
        sessionStorage.removeItem('paymentId')
        sessionStorage.removeItem('addressId')
        sessionStorage.removeItem('deliveryMethodId')
        sessionStorage.removeItem('couponDetails')
        sessionStorage.removeItem('couponDiscount')
        this.basketService.updateNumberOfCartItems()
        this.ngZone.run(async () => await this.router.navigate(['/order-completion', orderConfirmationId]))
      },
      error: (err) => {
        console.log(err)
        this.snackBarHelperService.open(err.error?.error.message, 'errorBar')
      }
    })
  }
}
