import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core'

import { type EnrichedChallenge } from '../../types/enriched-challenge.model'
import { type Config } from '../../../../shared/services/configuration.service'
import { TranslateModule } from '@ngx-translate/core'
import { MatIconModule } from '@angular/material/icon'
import { WarningCard } from '../warning-card/warning-card'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'tutorial-mode-warning',
  templateUrl: './tutorial-mode-warning.html',
  imports: [WarningCard, MatIconModule, TranslateModule]
})
export class TutorialModeWarning {
  readonly allChallenges = input.required<EnrichedChallenge[]>()
  readonly applicationConfig = input<Config | null>(null)

  readonly tutorialModeActive = computed(() => {
    if (!this.applicationConfig()?.challenges?.restrictToTutorialsFirst) {
      return false
    }
    return !this.allChallenges()
      .filter(challenge => challenge.tutorialOrder !== null)
      .every(challenge => challenge.solved)
  })
}
