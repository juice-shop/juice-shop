/*!
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type ComponentFixture, TestBed } from '@angular/core/testing'
import { provideZoneChangeDetection } from '@angular/core'
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router'
import { Location } from '@angular/common'
import { TranslateModule, TranslateService } from '@ngx-translate/core'
import { MatDialog } from '@angular/material/dialog'
import { of, Subject, throwError } from 'rxjs'

import { ProductPageComponent } from './product-page.component'
import { ProductService } from '../Services/product.service'
import { BasketService } from '../Services/basket.service'
import { ProductReviewService } from '../Services/product-review.service'
import { UserService } from '../Services/user.service'
import { SnackBarHelperService } from '../Services/snack-bar-helper.service'
import { DeluxeGuard } from '../app.guard'
import { type AlternateImage } from '../Models/product.model'

if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
        observe () {}
        unobserve () {}
        disconnect () {}
    } as any
}

describe('ProductPageComponent', () => {
    let component: ProductPageComponent
    let fixture: ComponentFixture<ProductPageComponent>
    let productService: any
    let basketService: any
    let productReviewService: any
    let userService: any
    let snackBarHelper: any
    let dialog: any
    let deluxeGuard: any
    let router: any
    let location: any
    let activatedRoute: any

    const testProduct = {
        id: 12,
        name: 'Apple Juice',
        description: '<p>Fresh apples</p>',
        image: 'apple_juice.jpg',
        price: 19.9,
        deluxePrice: 19.9
    }

    beforeEach(async () => {
        productService = {
            get: vi.fn().mockName('ProductService.get'),
            search: vi.fn().mockName('ProductService.search')
        }
        productService.get.mockReturnValue(of(testProduct))
        productService.search.mockReturnValue(of([]))

        basketService = {
            find: vi.fn().mockName('BasketService.find'),
            get: vi.fn().mockName('BasketService.get'),
            put: vi.fn().mockName('BasketService.put'),
            save: vi.fn().mockName('BasketService.save'),
            addToGuestBasket: vi.fn().mockName('BasketService.addToGuestBasket'),
            updateNumberOfCartItems: vi.fn().mockName('BasketService.updateNumberOfCartItems')
        }
        basketService.find.mockReturnValue(of({ Products: [] }))
        basketService.get.mockReturnValue(of({ id: 1, quantity: 1 }))
        basketService.put.mockReturnValue(of({ ProductId: 12 }))
        basketService.save.mockReturnValue(of({ ProductId: 12 }))

        productReviewService = {
            get: vi.fn().mockName('ProductReviewService.get'),
            create: vi.fn().mockName('ProductReviewService.create'),
            like: vi.fn().mockName('ProductReviewService.like')
        }
        productReviewService.get.mockReturnValue(of([]))
        productReviewService.create.mockReturnValue(of({}))
        productReviewService.like.mockReturnValue(of({}))

        userService = {
            whoAmI: vi.fn().mockName('UserService.whoAmI')
        }
        userService.whoAmI.mockReturnValue(of({ email: 'user@example.com' }))

        snackBarHelper = {
            open: vi.fn().mockName('SnackBarHelperService.open')
        }
        dialog = {
            open: vi.fn().mockName('MatDialog.open')
        }
        dialog.open.mockReturnValue({ afterClosed: () => of(undefined) })
        deluxeGuard = {
            isDeluxe: vi.fn().mockName('DeluxeGuard.isDeluxe')
        }
        deluxeGuard.isDeluxe.mockReturnValue(false)
        router = {
            navigate: vi.fn().mockName('Router.navigate')
        }
        location = {
            back: vi.fn().mockName('Location.back')
        }

        activatedRoute = {
            paramMap: of(convertToParamMap({ id: '12' })),
            queryParamMap: of(convertToParamMap({ q: 'apple' }))
        }

        await TestBed.configureTestingModule({
            imports: [TranslateModule.forRoot(), ProductPageComponent],
            providers: [
                provideZoneChangeDetection(),
                { provide: ActivatedRoute, useValue: activatedRoute },
                { provide: Router, useValue: router },
                { provide: Location, useValue: location },
                { provide: ProductService, useValue: productService },
                { provide: BasketService, useValue: basketService },
                { provide: ProductReviewService, useValue: productReviewService },
                { provide: UserService, useValue: userService },
                { provide: SnackBarHelperService, useValue: snackBarHelper },
                { provide: MatDialog, useValue: dialog },
                { provide: DeluxeGuard, useValue: deluxeGuard }
            ]
        })
            .compileComponents()

        const translateService = TestBed.inject(TranslateService)
        vi.spyOn(translateService, 'get').mockReturnValue(of('ok'))

        fixture = TestBed.createComponent(ProductPageComponent)
        component = fixture.componentInstance
        fixture.detectChanges()
    })

    it('should create', () => {
        expect(component).toBeTruthy()
    })

    it('should keep the reviews panel closed by default', () => {
        expect(component.reviewsExpanded()).toBe(false)
    })

    it('should open the reviews panel when the goto-reviews query param is true', async () => {
        activatedRoute.queryParamMap = of(convertToParamMap({ 'goto-reviews': 'true' }))
        const reviewsFixture = TestBed.createComponent(ProductPageComponent)
        const reviewsComponent = reviewsFixture.componentInstance
        reviewsFixture.detectChanges()
        await vi.waitFor(() => expect(reviewsComponent.reviewsExpanded()).toBe(true))
    })

    it('should scroll to the reviews section when the goto-reviews query param is true', async () => {
        activatedRoute.queryParamMap = of(convertToParamMap({ 'goto-reviews': 'true' }))
        const scrollFixture = TestBed.createComponent(ProductPageComponent)
        const scrollComponent = scrollFixture.componentInstance
        const scrollSpy = vi.spyOn(scrollComponent as any, 'scrollToReviewsSection').mockImplementation(() => {})
        scrollFixture.detectChanges()
        await vi.waitFor(() => {
            scrollFixture.detectChanges()
            expect(scrollSpy).toHaveBeenCalled()
        })
    })

    it('should add the product to the guest basket when logged out', () => {
        localStorage.removeItem('token')
        component.addToBasket()
        expect(basketService.addToGuestBasket).toHaveBeenCalledWith(12, 1)
        expect(productService.get).toHaveBeenCalledWith(12)
    })

    it('should save a new basket item when logged in', () => {
        localStorage.setItem('token', 'token')
        sessionStorage.setItem('bid', '4711')
        basketService.find.mockReturnValue(of({ Products: [] }))
        basketService.save.mockReturnValue(of({ ProductId: 12 }))
        component.addToBasket()
        expect(basketService.find).toHaveBeenCalledWith(4711)
        expect(basketService.save).toHaveBeenCalledWith({ ProductId: 12, BasketId: '4711', quantity: 1 })
    })

    it('should increment and decrement the quantity, never below one', () => {
        component.incrementQuantity()
        component.incrementQuantity()
        expect(component.quantity()).toBe(3)
        component.decrementQuantity()
        expect(component.quantity()).toBe(2)
        component.decrementQuantity()
        component.decrementQuantity()
        expect(component.quantity()).toBe(1)
    })

    it('should add the selected quantity to the guest basket', () => {
        localStorage.removeItem('token')
        component.quantity.set(3)
        component.addToBasket()
        expect(basketService.addToGuestBasket).toHaveBeenCalledWith(12, 3)
    })

    it('should save the selected quantity for a new basket item when logged in', () => {
        localStorage.setItem('token', 'token')
        sessionStorage.setItem('bid', '4711')
        basketService.find.mockReturnValue(of({ Products: [] }))
        basketService.save.mockReturnValue(of({ ProductId: 12 }))
        component.quantity.set(3)
        component.addToBasket()
        expect(basketService.save).toHaveBeenCalledWith({ ProductId: 12, BasketId: '4711', quantity: 3 })
    })

    it('should increment the quantity of an existing basket item', () => {
        localStorage.setItem('token', 'token')
        sessionStorage.setItem('bid', '4711')
        basketService.find.mockReturnValue(of({ Products: [{ id: 12, BasketItem: { id: 99 } }] }))
        basketService.get.mockReturnValue(of({ id: 99, quantity: 2 }))
        basketService.put.mockReturnValue(of({ ProductId: 12 }))
        component.addToBasket()
        expect(basketService.find).toHaveBeenCalledWith(4711)
        expect(basketService.get).toHaveBeenCalledWith(99)
        expect(basketService.put).toHaveBeenCalledWith(99, { quantity: 3 })
        expect(basketService.updateNumberOfCartItems).toHaveBeenCalled()
    })

    it('should report logged-in state from the stored token', () => {
        localStorage.removeItem('token')
        expect(component.isLoggedIn()).toBe(false)
        localStorage.setItem('token', 'token')
        expect(component.isLoggedIn()).toBe(true)
        localStorage.removeItem('token')
    })

    it('should delegate deluxe state to DeluxeGuard', () => {
        deluxeGuard.isDeluxe.mockReturnValue(true)
        expect(component.isDeluxe()).toBe(true)
        expect(deluxeGuard.isDeluxe).toHaveBeenCalled()
    })

    it('should compute bonus points from the product price', async () => {
        const pointsFixture = TestBed.createComponent(ProductPageComponent)
        const pointsComponent = pointsFixture.componentInstance
        pointsFixture.detectChanges()
        await vi.waitFor(() => expect(pointsComponent.points()).toBe(2))
    })

    it('should show the normal price for non-deluxe users', async () => {
        deluxeGuard.isDeluxe.mockReturnValue(false)
        productService.get.mockReturnValue(of({ ...testProduct, deluxePrice: 9.99 }))
        const priceFixture = TestBed.createComponent(ProductPageComponent)
        priceFixture.detectChanges()
        await vi.waitFor(() => {
            priceFixture.detectChanges()
            const price = priceFixture.nativeElement.querySelector('.item-price')
            expect(price).toBeTruthy()
            expect(price.textContent).toContain('19.9')
            expect(price.querySelector('.expired')).toBeNull()
        })
    })

    it('should show the deluxe price struck through for deluxe users', async () => {
        deluxeGuard.isDeluxe.mockReturnValue(true)
        productService.get.mockReturnValue(of({ ...testProduct, deluxePrice: 9.99 }))
        const priceFixture = TestBed.createComponent(ProductPageComponent)
        priceFixture.detectChanges()
        await vi.waitFor(() => {
            priceFixture.detectChanges()
            const price = priceFixture.nativeElement.querySelector('.item-price')
            expect(price).toBeTruthy()
            expect(price.querySelector('.expired')?.textContent).toContain('19.9')
            expect(price.textContent).toContain('9.99')
        })
    })

    it('should go back using browser history when available', () => {
        Object.defineProperty(window.history, 'length', { configurable: true, get: () => 3 })
        component.goBack()
        expect(location.back).toHaveBeenCalled()
    })

    it('should fall back to search when there is no history', () => {
        Object.defineProperty(window.history, 'length', { configurable: true, get: () => 1 })
        component.goBack()
        expect(router.navigate).toHaveBeenCalledWith(['/search'])
    })

    it('should render the product reviews section for the loaded product', async () => {
        const reviewsFixture = TestBed.createComponent(ProductPageComponent)
        reviewsFixture.detectChanges()
        await vi.waitFor(() => {
            reviewsFixture.detectChanges()
            expect(reviewsFixture.nativeElement.querySelector('app-product-reviews')).toBeTruthy()
        })
    })
    it('should load related products excluding the current product', async () => {
        productService.search.mockReturnValue(of([
            { id: 12, name: 'Current' },
            ...Array.from({ length: 10 }, (_, index) => ({ id: index + 1, name: `Product ${index + 1}` }))
        ]))
        const relatedFixture = TestBed.createComponent(ProductPageComponent)
        const relatedComponent = relatedFixture.componentInstance
        relatedFixture.detectChanges()
        await vi.waitFor(() => {
            const related = relatedComponent.relatedProductsResource.value() as any[]
            expect(related).toHaveLength(10)
            expect(related.some((product) => product.id === 12)).toBe(false)
        })
        expect(productService.search).toHaveBeenCalledWith('apple')
    })

    it('should display one row of related products based on the grid columns', () => {
        component.columnCount.set(1)
        expect(component.relatedDisplayCount()).toBe(1)
        component.columnCount.set(3)
        expect(component.relatedDisplayCount()).toBe(3)
        component.columnCount.set(4)
        expect(component.relatedDisplayCount()).toBe(4)
        component.columnCount.set(6)
        expect(component.relatedDisplayCount()).toBe(6)
    })

    it('should show a spinner while the product is loading', async () => {
        const pending = new Subject<any>()
        productService.get.mockReturnValue(pending)
        const loadingFixture = TestBed.createComponent(ProductPageComponent)
        loadingFixture.detectChanges()
        expect(loadingFixture.nativeElement.querySelector('mat-spinner[aria-label="Loading"]')).toBeTruthy()
        expect(loadingFixture.nativeElement.querySelector('.details')).toBeNull()

        pending.next(testProduct)
        pending.complete()
        await vi.waitFor(() => {
            loadingFixture.detectChanges()
            expect(loadingFixture.nativeElement.querySelector('.details')).toBeTruthy()
            expect(loadingFixture.nativeElement.querySelector('mat-spinner[aria-label="Loading"]')).toBeNull()
        })
    })

    it('should show a spinner while related products are loading', async () => {
        const pending = new Subject<any[]>()
        productService.search.mockReturnValue(pending)
        const relatedLoadingFixture = TestBed.createComponent(ProductPageComponent)
        relatedLoadingFixture.detectChanges()
        await vi.waitFor(() => {
            relatedLoadingFixture.detectChanges()
            expect(relatedLoadingFixture.nativeElement.querySelector('.details')).toBeTruthy()
        })
        expect(relatedLoadingFixture.nativeElement.querySelector('mat-spinner[aria-label="Loading related products"]')).toBeTruthy()
        expect(relatedLoadingFixture.nativeElement.querySelector('.products-grid')).toBeNull()

        pending.next([])
        pending.complete()
        await vi.waitFor(() => {
            relatedLoadingFixture.detectChanges()
            expect(relatedLoadingFixture.nativeElement.querySelector('mat-spinner[aria-label="Loading related products"]')).toBeNull()
        })
    })

    it('should show a "Product not found" message when the product does not exist', async () => {
        productService.get.mockReturnValue(of(undefined))
        const notFoundFixture = TestBed.createComponent(ProductPageComponent)
        notFoundFixture.detectChanges()
        await vi.waitFor(() => {
            notFoundFixture.detectChanges()
            expect(notFoundFixture.nativeElement.querySelector('.status-message')).toBeTruthy()
        })
    })

    describe('error handling and edge cases', () => {
        let logSpy: any

        beforeEach(() => {
            logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
            localStorage.setItem('token', 'token')
            sessionStorage.setItem('bid', '4711')
        })

        afterEach(() => {
            localStorage.removeItem('token')
            logSpy.mockRestore()
        })

        it('should do nothing when no product id is in the route', () => {
            activatedRoute.paramMap = of(convertToParamMap({}))
            const noIdFixture = TestBed.createComponent(ProductPageComponent)
            noIdFixture.detectChanges()
            noIdFixture.componentInstance.addToBasket()
            expect(basketService.find).not.toHaveBeenCalled()
            expect(basketService.addToGuestBasket).not.toHaveBeenCalled()
        })

        it('should treat a failed product lookup as no product', async () => {
            productService.get.mockReturnValue(throwError(() => new Error('failed')))
            const failedFixture = TestBed.createComponent(ProductPageComponent)
            failedFixture.detectChanges()
            await vi.waitFor(() => expect(failedFixture.componentInstance.productResource.isLoading()).toBe(false))
            expect(failedFixture.componentInstance.points()).toBe(0)
            expect(failedFixture.componentInstance.backgroundImage()).toBe('')
        })

        it('should show no related products when the search fails', async () => {
            productService.search.mockReturnValue(throwError(() => new Error('failed')))
            const failedFixture = TestBed.createComponent(ProductPageComponent)
            failedFixture.detectChanges()
            await vi.waitFor(() => expect(failedFixture.componentInstance.relatedProductsResource.isLoading()).toBe(false))
            expect(failedFixture.componentInstance.relatedProducts()).toEqual([])
        })

        it('should keep all other products when no search query is given', async () => {
            activatedRoute.queryParamMap = of(convertToParamMap({}))
            productService.search.mockReturnValue(of([
                { id: 12, name: 'Current' },
                ...Array.from({ length: 5 }, (_, index) => ({ id: index + 1, name: `Product ${index + 1}` }))
            ]))
            const shuffledFixture = TestBed.createComponent(ProductPageComponent)
            shuffledFixture.detectChanges()
            await vi.waitFor(() => {
                const ids = (shuffledFixture.componentInstance.relatedProductsResource.value() as any[]).map((product) => product.id)
                expect(ids.sort()).toEqual([1, 2, 3, 4, 5])
            })
        })

        it('should log an error when the guest basket product lookup fails', () => {
            localStorage.removeItem('token')
            const error = new Error('failed')
            productService.get.mockReturnValue(throwError(() => error))
            component.addToBasket()
            expect(logSpy).toHaveBeenCalledWith(error)
        })

        it('should log an error when the basket cannot be loaded', () => {
            const error = new Error('failed')
            basketService.find.mockReturnValue(throwError(() => error))
            component.addToBasket()
            expect(logSpy).toHaveBeenCalledWith(error)
            expect(basketService.save).not.toHaveBeenCalled()
        })

        it('should log an error when the existing basket item cannot be loaded', () => {
            const error = new Error('failed')
            basketService.find.mockReturnValue(of({ Products: [{ id: 12, BasketItem: { id: 99 } }] }))
            basketService.get.mockReturnValue(throwError(() => error))
            component.addToBasket()
            expect(logSpy).toHaveBeenCalledWith(error)
            expect(basketService.put).not.toHaveBeenCalled()
        })

        it('should show the server error when increasing the basket item fails', () => {
            const error = { error: { error: 'Not allowed' } }
            basketService.find.mockReturnValue(of({ Products: [{ id: 12, BasketItem: { id: 99 } }] }))
            basketService.put.mockReturnValue(throwError(() => error))
            component.addToBasket()
            expect(snackBarHelper.open).toHaveBeenCalledWith('Not allowed', 'errorBar')
            expect(logSpy).toHaveBeenCalledWith(error)
        })

        it('should log an error when the product lookup after increasing fails', () => {
            const error = new Error('failed')
            basketService.find.mockReturnValue(of({ Products: [{ id: 12, BasketItem: { id: 99 } }] }))
            productService.get.mockReturnValue(throwError(() => error))
            component.addToBasket()
            expect(logSpy).toHaveBeenCalledWith(error)
            expect(basketService.updateNumberOfCartItems).not.toHaveBeenCalled()
        })

        it('should show the server error when saving a new basket item fails', () => {
            const error = { error: { error: 'Not allowed' } }
            basketService.save.mockReturnValue(throwError(() => error))
            component.addToBasket()
            expect(snackBarHelper.open).toHaveBeenCalledWith('Not allowed', 'errorBar')
            expect(logSpy).toHaveBeenCalledWith(error)
        })

        it('should log an error when the product lookup after saving fails', () => {
            const error = new Error('failed')
            productService.get.mockReturnValue(throwError(() => error))
            component.addToBasket()
            expect(logSpy).toHaveBeenCalledWith(error)
            expect(basketService.updateNumberOfCartItems).not.toHaveBeenCalled()
        })

        it('should fall back to the translation id when the translation fails', () => {
            vi.spyOn(TestBed.inject(TranslateService), 'get').mockReturnValue(throwError(() => 'BASKET_ADD_PRODUCT'))
            component.addToBasket()
            expect(snackBarHelper.open).toHaveBeenCalledWith('BASKET_ADD_PRODUCT', 'confirmBar')
        })

        describe('related products grid', () => {
            let grid: HTMLElement

            beforeEach(() => {
                grid = document.createElement('div')
                document.body.appendChild(grid)
            })

            afterEach(() => {
                grid.remove()
                vi.restoreAllMocks()
            })

            it('should update the column count from the computed grid style', () => {
                vi.spyOn(window, 'getComputedStyle').mockReturnValue({ gridTemplateColumns: '1fr 1fr 1fr' } as any)
                ;(component as any).updateColumnCount(grid)
                expect(component.columnCount()).toBe(3)
            })

            it('should ignore grids that are no longer attached to the document', () => {
                grid.remove()
                ;(component as any).updateColumnCount(grid)
                expect(component.columnCount()).toBe(4)
            })

            it('should observe a grid only once and disconnect on destroy', () => {
                const observe = vi.fn()
                const disconnect = vi.fn()
                const originalObserver = globalThis.ResizeObserver
                globalThis.ResizeObserver = vi.fn(function () {
                    return { observe, disconnect }
                }) as any
                ;(component as any).observeGrid(grid)
                ;(component as any).observeGrid(grid)
                globalThis.ResizeObserver = originalObserver
                expect(observe).toHaveBeenCalledTimes(1)
                component.ngOnDestroy()
                expect(disconnect).toHaveBeenCalled()
            })
        })
    })

    describe('product images', () => {
        const avifCandidates = [
            { file: 'apple_juice-1x.avif', format: 'image/avif', density: '1x' },
            { file: 'apple_juice-2x.avif', format: 'image/avif', density: '2x' },
            { file: 'apple_juice-3x.avif', format: 'image/avif', density: '3x' }
        ] as AlternateImage[]

        const renderWithProduct = (product: any) => {
            productService.get.mockReturnValue(of(product))
            const imagesFixture = TestBed.createComponent(ProductPageComponent)
            imagesFixture.detectChanges()
            return imagesFixture
        }

        it('should fall back to a plain url when the product has no alternate images', async () => {
            const imagesFixture = renderWithProduct(testProduct)
            await vi.waitFor(() => {
                imagesFixture.detectChanges()
                expect(imagesFixture.componentInstance.backgroundImage()).toBe('url("assets/public/images/products/apple_juice.jpg")')
            })
        })

        it('should offer every alternate image ahead of the original as an image-set', async () => {
            const imagesFixture = renderWithProduct({ ...testProduct, alternateImages: avifCandidates })
            await vi.waitFor(() => {
                imagesFixture.detectChanges()
                expect(imagesFixture.componentInstance.backgroundImage()).toBe(
                    'image-set(' +
                    'url("assets/public/images/products/apple_juice-1x.avif") type("image/avif") 1x, ' +
                    'url("assets/public/images/products/apple_juice-2x.avif") type("image/avif") 2x, ' +
                    'url("assets/public/images/products/apple_juice-3x.avif") type("image/avif") 3x, ' +
                    'url("assets/public/images/products/apple_juice.jpg") 1x)'
                )
            })
        })

        it('should skip width-based candidates that image-set cannot express', async () => {
            const imagesFixture = renderWithProduct({
                ...testProduct,
                alternateImages: [
                    { file: 'apple_juice-2x.avif', format: 'image/avif', density: '2x' },
                    { file: 'apple_juice-800.avif', format: 'image/avif', width: '800w' }
                ]
            })
            await vi.waitFor(() => {
                imagesFixture.detectChanges()
                expect(imagesFixture.componentInstance.backgroundImage()).toBe(
                    'image-set(' +
                    'url("assets/public/images/products/apple_juice-2x.avif") type("image/avif") 2x, ' +
                    'url("assets/public/images/products/apple_juice.jpg") 1x)'
                )
            })
        })

        it('should render the same alternate images that the backdrop reuses', async () => {
            const imagesFixture = renderWithProduct({ ...testProduct, alternateImages: avifCandidates })
            await vi.waitFor(() => {
                imagesFixture.detectChanges()
                const srcset = imagesFixture.nativeElement.querySelector('picture source[type="image/avif"]')?.getAttribute('srcset')
                expect(srcset).toBeTruthy()
                for (const candidate of avifCandidates) {
                    expect(srcset).toContain(`assets/public/images/products/${candidate.file} ${candidate.density}`)
                    expect(imagesFixture.componentInstance.backgroundImage()).toContain(`url("assets/public/images/products/${candidate.file}")`)
                }
            })
        })
    })
})
