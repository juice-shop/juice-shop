import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core'

import { type EnrichedChallenge } from '../../types/enriched-challenge.model'
import { TranslateModule } from '@ngx-translate/core'
import { ScoreCard } from '../score-card/score-card'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'coding-challenge-progress-score-card',
  templateUrl: './coding-challenge-progress-score-card.html',
  styleUrls: ['./coding-challenge-progress-score-card.scss'],
  imports: [ScoreCard, TranslateModule]
})
export class CodingChallengeProgressScoreCard {
  readonly allChallenges = input<EnrichedChallenge[]>([])

  private readonly codingChallenges = computed(() =>
    this.allChallenges().filter(challenge => challenge.hasCodingChallenge)
  )

  readonly solvedCodingChallenges = computed(() =>
    this.codingChallenges().map(c => c.codingChallengeStatus).reduce((a, b) => a + b, 0)
  )

  // multiply by 2 because each coding challenge has 2 parts (find it and fix it)
  readonly availableCodingChallenges = computed(() => this.codingChallenges().length * 2)
}
