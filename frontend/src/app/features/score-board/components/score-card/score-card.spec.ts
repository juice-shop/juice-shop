import { type ComponentFixture, TestBed } from '@angular/core/testing'

import { ScoreCard } from './score-card'

describe('ScoreCard', () => {
    let component: ScoreCard
    let fixture: ComponentFixture<ScoreCard>

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ScoreCard]
        })
            .compileComponents()

        fixture = TestBed.createComponent(ScoreCard)
        component = fixture.componentInstance

        fixture.componentRef.setInput('description', 'Test')
        fixture.componentRef.setInput('total', 10)
        fixture.componentRef.setInput('score', 5)
        fixture.detectChanges()
    })

    it('should create', () => {
        expect(component).toBeTruthy()
    })
})
