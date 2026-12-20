import { Component, inject, ChangeDetectionStrategy } from '@angular/core'
import { LocalBackupService } from '../../../../../../Services/local-backup.service'
import { MatIconModule } from '@angular/material/icon'
import { MatButtonModule } from '@angular/material/button'
import { TranslateModule } from '@ngx-translate/core'
import { MatDialogContent, MatDialogTitle, MatDialogActions, MatDialogClose } from '@angular/material/dialog'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'score-board-additional-settings-dialog',
  templateUrl: './score-board-additional-settings-dialog.html',
  styleUrls: ['./score-board-additional-settings-dialog.scss'],
  imports: [MatDialogContent, MatDialogTitle, TranslateModule, MatButtonModule, MatIconModule, MatDialogActions, MatDialogClose]
})
export class ScoreBoardAdditionalSettingsDialog {
  localBackupService = inject(LocalBackupService)

}
