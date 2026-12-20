import { type ComponentFixture, TestBed } from '@angular/core/testing'

import { CategoryFilter } from './category-filter'
import { type EnrichedChallenge } from '../../../../types/enriched-challenge.model'
import { TranslateModule } from '@ngx-translate/core'
import { MatTooltipModule } from '@angular/material/tooltip'

describe('CategoryFilter', () => {
    let component: CategoryFilter
    let fixture: ComponentFixture<CategoryFilter>

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                TranslateModule.forRoot(),
                MatTooltipModule,
                CategoryFilter
            ]
        })
            .compileComponents()

        fixture = TestBed.createComponent(CategoryFilter)
        component = fixture.componentInstance

        component.allChallenges = [
            { category: 'category-one' } as EnrichedChallenge,
            { category: 'category-one' } as EnrichedChallenge,
            { category: 'category-two' } as EnrichedChallenge,
            { category: 'category-three' } as EnrichedChallenge
        ]
        component.categories = []
        fixture.detectChanges()
    })

    it('should extract all categories from passed in challenges', () => {
        const availableCategories = CategoryFilter.getAvailableCategories(component.allChallenges)
        expect(availableCategories).toContain('category-one')
        expect(availableCategories).toContain('category-two')
        expect(availableCategories).toContain('category-three')
    })

    it('toggle should add and remove selected categories', () => {
        component.toggleCategorySelected('category-one')
        expect(component.categories).toContain('category-one')
        expect(component.isCategorySelected('category-one')).toBe(true)
        component.toggleCategorySelected('category-one')
        expect(component.categories).not.toContain('category-one')
        expect(component.isCategorySelected('category-one')).toBe(false)
    })

    it('reset should clear categories', () => {
        component.toggleCategorySelected('category-one')
        component.toggleCategorySelected('category-two')
        expect(component.isAllCategoriesSelected()).toBe(false)
        component.resetCategoryFilter()
        expect(component.isAllCategoriesSelected()).toBe(true)
    })
})
