import { type ComponentFixture, TestBed } from '@angular/core/testing'

import { ScoreCard } from '../score-card/score-card'
import { CodingChallengeProgressScoreCard } from './coding-challenge-progress-score-card'
import { TranslateModule } from '@ngx-translate/core'

describe('CodingChallengeProgressScoreCard', () => {
    let component: CodingChallengeProgressScoreCard
    let fixture: ComponentFixture<CodingChallengeProgressScoreCard>

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TranslateModule.forRoot(), ScoreCard,
                CodingChallengeProgressScoreCard]
        })
            .compileComponents()

        fixture = TestBed.createComponent(CodingChallengeProgressScoreCard)
        component = fixture.componentInstance
        fixture.detectChanges()
    })

    it('should create', () => {
        expect(component).toBeTruthy()
    })
})
