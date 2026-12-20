import { type ComponentFixture, TestBed } from '@angular/core/testing'

import { HackingChallengeProgressScoreCard } from './hacking-challenge-progress-score-card'
import { TranslateModule } from '@ngx-translate/core'
import { ScoreCard } from '../score-card/score-card'

describe('HackingChallengeProgressScoreCard', () => {
    let component: HackingChallengeProgressScoreCard
    let fixture: ComponentFixture<HackingChallengeProgressScoreCard>

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TranslateModule.forRoot(), ScoreCard, HackingChallengeProgressScoreCard]
        })
            .compileComponents()

        fixture = TestBed.createComponent(HackingChallengeProgressScoreCard)
        component = fixture.componentInstance
        fixture.detectChanges()
    })

    it('should create', () => {
        expect(component).toBeTruthy()
    })
})
