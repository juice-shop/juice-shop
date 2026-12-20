import { Component, computed, input, model, ChangeDetectionStrategy } from '@angular/core'

import { FilterSetting } from '../../filter-settings/filter-setting.model'
import { type EnrichedChallenge } from '../../types/enriched-challenge.model'
import { TranslateModule } from '@ngx-translate/core'
import { MatButtonModule } from '@angular/material/button'
import { WarningCard } from '../warning-card/warning-card'
import { NgClass } from '@angular/common'
import { library } from '@fortawesome/fontawesome-svg-core'
import { faWindows } from '@fortawesome/free-brands-svg-icons'

library.add(faWindows)

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'challenges-unavailable-warning',
  templateUrl: './challenges-unavailable-warning.html',
  styleUrls: ['./challenges-unavailable-warning.scss'],
  imports: [WarningCard, NgClass, MatButtonModule, TranslateModule]
})
export class ChallengesUnavailableWarning {
  readonly challenges = input.required<EnrichedChallenge[]>()
  readonly filterSetting = model.required<FilterSetting>()

  private readonly disabledChallenges = computed(() =>
    this.challenges().filter(challenge => challenge.disabledEnv !== null)
  )

  private readonly disabledOnWindowsChallenges = computed(() =>
    this.disabledChallenges().filter(challenge => challenge.disabledEnv === 'Windows')
  )

  readonly numberOfDisabledChallenges = computed(() => this.disabledChallenges().length)
  readonly disabledBecauseOfEnv = computed(() => {
    const disabled = this.disabledChallenges()
    return disabled.length > 0 ? disabled[0].disabledEnv : null
  })

  readonly disabledOnWindows = computed(() => this.disabledOnWindowsChallenges().length > 0)
  readonly numberOfDisabledChallengesOnWindows = computed(() => this.disabledOnWindowsChallenges().length)

  toggleShowDisabledChallenges () {
    this.filterSetting.update(current => ({
      ...structuredClone(current),
      showDisabledChallenges: !current.showDisabledChallenges
    }))
  }
}
