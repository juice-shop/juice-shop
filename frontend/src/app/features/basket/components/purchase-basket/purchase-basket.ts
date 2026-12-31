/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, EventEmitter, Input, type OnInit, Output, inject, ChangeDetectionStrategy } from '@angular/core'
import { BasketService, type GuestBasketQuantityInfo } from '../../../../shared/services/basket.service'
import { UserService } from '../../../../shared/services/user.service'
import { ProductService } from '../../../../shared/services/product.service'
import { ProductImage } from '../../../product/components/product-image/product-image'
import { QuantityService } from '../../../../shared/services/quantity.service'
import { library } from '@fortawesome/fontawesome-svg-core'
import { faTrashAlt } from '@fortawesome/free-regular-svg-icons/'
import { faMinusSquare, faPlusSquare } from '@fortawesome/free-solid-svg-icons'
import { DeluxeGuard } from '../../../../app-guard'
import { SnackBarHelperService } from '../../../../shared/services/snack-bar-helper.service'
import { TranslateModule } from '@ngx-translate/core'
import { MatIconButton } from '@angular/material/button'
import { forkJoin, of } from 'rxjs'
import { catchError, map } from 'rxjs/operators'

import { MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatFooterCellDef, MatFooterCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatFooterRowDef, MatFooterRow } from '@angular/material/table'

library.add(faTrashAlt, faMinusSquare, faPlusSquare)

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-purchase-basket',
  templateUrl: './purchase-basket.html',
  styleUrls: ['./purchase-basket.scss'],
  imports: [MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatFooterCellDef, MatFooterCell, MatIconButton, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatFooterRowDef, MatFooterRow, TranslateModule, ProductImage]
})
export class PurchaseBasket implements OnInit {
  private readonly deluxeGuard = inject(DeluxeGuard)
  private readonly basketService = inject(BasketService)
  private readonly userService = inject(UserService)
  private readonly productService = inject(ProductService)
  private readonly quantityService = inject(QuantityService)
  private readonly snackBarHelperService = inject(SnackBarHelperService)

  @Input() public allowEdit = false
  @Input() public displayTotal = false
  @Input() public totalPrice = true
  @Output() emitTotal = new EventEmitter()
  @Output() emitProductCount = new EventEmitter()
  public tableColumns = ['image', 'product', 'quantity', 'price']
  public dataSource = []
  public bonus = 0
  public itemTotal = 0
  public userEmail: string
  private guestQuantityInfo = new Map<number, GuestBasketQuantityInfo>()

  ngOnInit (): void {
    if (this.allowEdit && !this.tableColumns.includes('remove')) {
      this.tableColumns.push('remove')
    }
    this.load()

    if (localStorage.getItem('token') == null) {
      this.userEmail = '(anonymous)'
      return
    }

    this.userService.whoAmI(['email']).subscribe({
      next: (data) => {
        this.userEmail = data.email || 'anonymous'
        this.userEmail = '(' + this.userEmail + ')'
      },
      error: (err) => {
        this.userEmail = '(anonymous)'
        console.log(err)
      }
    })
  }

  load () {
    if (localStorage.getItem('token') == null) {
      this.loadGuestBasket()
      return
    }

    this.basketService.find(parseInt(sessionStorage.getItem('bid'), 10)).subscribe({
      next: (basket) => {
        if (this.isDeluxe()) {
          basket.Products.forEach(product => {
            product.price = product.deluxePrice
          })
        }
        this.dataSource = basket.Products

        this.itemTotal = basket.Products.reduce((itemTotal, product) => itemTotal + product.price * product.BasketItem.quantity, 0)

        this.bonus = basket.Products.reduce((bonusPoints, product) => bonusPoints + Math.round(product.price / 10) * product.BasketItem.quantity, 0)
        this.sendToParent(this.dataSource.length)
      },
      error: (err) => { console.log(err) }
    })
  }

  private loadGuestBasket () {
    const guestBasketItems = this.basketService.getGuestBasketItems()
    if (guestBasketItems.length === 0) {
      this.dataSource = []
      this.itemTotal = 0
      this.bonus = 0
      this.sendToParent(this.dataSource.length)
      return
    }

    const guestProductRequests = guestBasketItems.map(item => {
      return this.productService.get(item.ProductId).pipe(
        map(product => ({ product, quantity: item.quantity })),
        catchError(() => of(null))
      )
    })

    forkJoin([this.quantityService.getAll().pipe(catchError(() => of([]))), ...guestProductRequests]).subscribe({
      next: ([quantities, ...productResults]) => {
        this.guestQuantityInfo = new Map(
          quantities.map(quantity => [quantity.ProductId, { quantity: quantity.quantity, limitPerUser: quantity.limitPerUser }])
        )

        this.dataSource = productResults
          .filter(result => result != null)
          .map(result => {
            const price = this.isDeluxe() ? result.product.deluxePrice : result.product.price
            return {
              ...result.product,
              price,
              BasketItem: {
                id: result.product.id,
                quantity: result.quantity
              }
            }
          })

        this.itemTotal = this.dataSource.reduce((itemTotal, product) => itemTotal + product.price * product.BasketItem.quantity, 0)
        this.bonus = this.dataSource.reduce((bonusPoints, product) => bonusPoints + Math.round(product.price / 10) * product.BasketItem.quantity, 0)
        this.sendToParent(this.dataSource.length)
      },
      error: (err) => { console.log(err) }
    })
  }

  delete (id) {
    if (localStorage.getItem('token') == null) {
      this.basketService.removeGuestBasketItem(id)
      this.load()
      return
    }

    this.basketService.del(id).subscribe({
      next: () => {
        this.load()
        this.basketService.updateNumberOfCartItems()
      },
      error: (err) => { console.log(err) }
    })
  }

  inc (id) {
    this.addToQuantity(id, 1)
  }

  dec (id) {
    this.addToQuantity(id, -1)
  }

  addToQuantity (id, value) {
    if (localStorage.getItem('token') == null) {
      const existingGuestItem = this.basketService.getGuestBasketItems().find(item => item.ProductId === id)
      if (existingGuestItem == null) {
        return
      }

      const newQuantity = existingGuestItem.quantity + value
      if (value > 0 && !this.isWithinGuestQuantityLimits(id, newQuantity)) {
        return
      }

      this.basketService.updateGuestBasketItemQuantity(id, newQuantity)
      this.load()
      return
    }

    this.basketService.get(id).subscribe({
      next: (basketItem) => {

        const newQuantity = basketItem.quantity + value
        this.basketService.put(id, { quantity: newQuantity < 1 ? 1 : newQuantity }).subscribe({
          next: () => {
            this.load()
            this.basketService.updateNumberOfCartItems()
          },
          error: (err) => {
            this.snackBarHelperService.open(err.error?.error, 'errorBar')
            console.log(err)
          }
        })
      },
      error: (err) => { console.log(err) }
    })
  }

  sendToParent (count) {
    this.emitTotal.emit([this.itemTotal, this.bonus])
    this.emitProductCount.emit(count)
  }

  isDeluxe () {
    return this.deluxeGuard.isDeluxe()
  }

  private isWithinGuestQuantityLimits (productId: number, quantity: number): boolean {
    const violation = this.basketService.getGuestBasketQuantityViolation(quantity, this.guestQuantityInfo.get(productId), this.isDeluxe())

    if (violation != null) {
      this.snackBarHelperService.openBasketQuantityViolation(violation)
      return false
    }

    return true
  }
}
