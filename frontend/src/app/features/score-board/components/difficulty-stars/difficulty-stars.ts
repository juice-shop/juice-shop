import { Component, input, ChangeDetectionStrategy } from '@angular/core'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'difficulty-stars',
  templateUrl: './difficulty-stars.html',
  styleUrls: ['./difficulty-stars.scss'],
  imports: []
})
export class DifficultyStars {
  readonly difficulty = input.required<1 | 2 | 3 | 4 | 5 | 6>()
}
