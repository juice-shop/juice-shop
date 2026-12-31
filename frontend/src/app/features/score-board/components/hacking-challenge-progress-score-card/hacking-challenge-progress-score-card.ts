import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core'
import { type EnrichedChallenge } from '../../types/enriched-challenge.model'
import { TranslateModule } from '@ngx-translate/core'
import { ScoreCard } from '../score-card/score-card'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'hacking-challenge-progress-score-card',
  templateUrl: './hacking-challenge-progress-score-card.html',
  styleUrls: ['./hacking-challenge-progress-score-card.scss'],
  imports: [ScoreCard, TranslateModule]
})
export class HackingChallengeProgressScoreCard {
  readonly allChallenges = input<EnrichedChallenge[]>([])

  readonly solvedChallenges = computed(() =>
    this.allChallenges().filter(challenge => challenge.solved).length
  )
}
