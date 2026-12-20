import { Component, ChangeDetectionStrategy } from '@angular/core'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'warning-card',
  templateUrl: './warning-card.html',
  styleUrls: ['./warning-card.scss'],
  standalone: true
})
export class WarningCard {}
