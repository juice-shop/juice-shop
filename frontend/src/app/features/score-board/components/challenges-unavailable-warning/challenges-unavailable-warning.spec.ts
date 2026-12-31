import { type ComponentFixture, TestBed } from '@angular/core/testing'

import { ChallengesUnavailableWarning } from './challenges-unavailable-warning'
import { TranslateModule } from '@ngx-translate/core'
import { DEFAULT_FILTER_SETTING } from '../../filter-settings/filter-setting.model'

describe('ChallengesUnavailableWarning', () => {
    let component: ChallengesUnavailableWarning
    let fixture: ComponentFixture<ChallengesUnavailableWarning>

    const defaultChallenges = [
        {
            category: 'foobar',
            name: 'my name',
            mitigationUrl: 'https://owasp.example.com',
            hasCodingChallenge: true,
            description: 'lorem ipsum',
            tagList: ['Easy'],
            disabledEnv: 'Docker'
        },
        {
            category: 'foobar',
            name: 'my name two',
            mitigationUrl: 'https://owasp.example.com',
            hasCodingChallenge: true,
            description: 'lorem ipsum',
            tagList: ['Easy'],
            disabledEnv: null
        }
    ] as any

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TranslateModule.forRoot(), ChallengesUnavailableWarning]
        })
            .compileComponents()

        fixture = TestBed.createComponent(ChallengesUnavailableWarning)
        component = fixture.componentInstance

        fixture.componentRef.setInput('challenges', defaultChallenges)
        fixture.componentRef.setInput('filterSetting', structuredClone(DEFAULT_FILTER_SETTING))

        fixture.detectChanges()
    })

    it('should properly calculate number of disabled challenges when there is one out of two', () => {
        expect(component.numberOfDisabledChallenges()).toBe(1)
        expect(component.disabledBecauseOfEnv()).toBe('Docker')
    })

    it('should properly calculate number of disabled challenges when there are none', () => {
        fixture.componentRef.setInput('challenges', [
            {
                category: 'foobar',
                name: 'my name',
                mitigationUrl: 'https://owasp.example.com',
                hasCodingChallenge: true,
                description: 'lorem ipsum',
                tagList: ['Easy'],
                disabledEnv: null
            }
        ])

        expect(component.numberOfDisabledChallenges()).toBe(0)
        expect(component.disabledBecauseOfEnv()).toBeNull()
    })

    it('should properly calculate number of disabled challenges when there are multiple of different type', () => {
        fixture.componentRef.setInput('challenges', [
            {
                category: 'foobar',
                name: 'my name',
                mitigationUrl: 'https://owasp.example.com',
                hasCodingChallenge: true,
                description: 'lorem ipsum',
                tagList: ['Easy'],
                disabledEnv: 'Docker'
            },
            {
                category: 'foobar',
                name: 'my name two',
                mitigationUrl: 'https://owasp.example.com',
                hasCodingChallenge: true,
                description: 'lorem ipsum',
                tagList: ['Easy'],
                disabledEnv: 'Windows'
            }
        ])

        expect(component.numberOfDisabledChallenges()).toBe(2)
        expect(component.disabledBecauseOfEnv()).toBe('Docker')
        expect(component.disabledOnWindows()).toBe(true)
        expect(component.numberOfDisabledChallengesOnWindows()).toBe(1)
    })

    it('should toggle via filter if disabled challenges are shown', () => {
        expect(component.filterSetting().showDisabledChallenges).toBe(true)

        component.toggleShowDisabledChallenges()

        expect(component.filterSetting().showDisabledChallenges).toBe(false)
    })
})
