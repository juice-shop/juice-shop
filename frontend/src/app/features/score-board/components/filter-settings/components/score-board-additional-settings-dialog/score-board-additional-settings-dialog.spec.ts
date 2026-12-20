import { type ComponentFixture, TestBed } from '@angular/core/testing'

import { ScoreBoardAdditionalSettingsDialog } from './score-board-additional-settings-dialog'
import { TranslateModule } from '@ngx-translate/core'
import { MatDialogModule } from '@angular/material/dialog'
import { LocalBackup } from '../../../../local-backup'

describe('ScoreBoardAdditionalSettingsDialog', () => {
    let component: ScoreBoardAdditionalSettingsDialog
    let fixture: ComponentFixture<ScoreBoardAdditionalSettingsDialog>

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TranslateModule.forRoot(), MatDialogModule, ScoreBoardAdditionalSettingsDialog],
            providers: [
                {
                    provide: LocalBackup,
                    useValue: {
                        save: () => null,
                        restore: () => null
                    }
                }
            ]
        }).compileComponents()

        fixture = TestBed.createComponent(ScoreBoardAdditionalSettingsDialog)
        component = fixture.componentInstance

        fixture.detectChanges()
    })

    it('should create', () => {
        expect(component).toBeTruthy()
    })
})
