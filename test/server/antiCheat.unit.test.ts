import { describe, it, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { type Challenge } from '../../data/types'
import * as codingChallengesModule from '../../lib/codingChallenges'

void describe('antiCheat', () => {
  let antiCheat: any
  let importCounter = 0
  beforeEach(async () => {
    // unique query string bypasses the module cache, so that each test gets a fresh module state
    antiCheat = await import(`../../lib/antiCheat?fresh=${importCounter++}`)
    antiCheat.reset()
  })

  void describe('calculateCheatScore', () => {
    void it('should return cheat score of 0 if challenge is tightly coupled to the previously solved one', () => {
      const challenge1: Challenge = { key: 'loginAdminChallenge', difficulty: 1 } as any
      const challenge2: Challenge = { key: 'weakPasswordChallenge', difficulty: 1 } as any

      antiCheat.calculateCheatScore(challenge1)
      const score = antiCheat.calculateCheatScore(challenge2)

      assert.equal(score, 0)
    })

    void it('should return cheat score of 0 if challenge is loosely coupled to the previously solved one', () => {
      const challenge1: Challenge = { key: 'localXssChallenge', difficulty: 1 } as any
      const challenge2: Challenge = { key: 'xssBonusChallenge', difficulty: 1 } as any

      antiCheat.calculateCheatScore(challenge1)
      const score = antiCheat.calculateCheatScore(challenge2)

      assert.equal(score, 0)
    })

    void it('should return cheat score of 0 if challenge is loosely coupled to one in the past', () => {
      const challenge1: Challenge = { key: 'localXssChallenge', difficulty: 1 } as any
      const challenge2: Challenge = { key: 'missingEncodingChallenge', difficulty: 1 } as any
      const challenge3: Challenge = { key: 'forgottenBackupChallenge', difficulty: 1 } as any
      const challenge4: Challenge = { key: 'xssBonusChallenge', difficulty: 1 } as any

      antiCheat.calculateCheatScore(challenge1)
      antiCheat.calculateCheatScore(challenge2)
      antiCheat.calculateCheatScore(challenge3)
      const score = antiCheat.calculateCheatScore(challenge4)

      assert.equal(score, 0)
    })

    void it('should assume cheating if two unrelated challenges are solved after each other', () => {
      const challenge1: Challenge = { key: 'localXssChallenge', difficulty: 1 } as any
      const challenge2: Challenge = { key: 'missingEncodingChallenge', difficulty: 1 } as any

      antiCheat.calculateCheatScore(challenge1)
      const score = antiCheat.calculateCheatScore(challenge2)

      assert.ok(score > 0)
    })
  })

  void describe('totalCheatScore', () => {
    void it('should return 0 if no challenges are solved', () => {
      assert.equal(antiCheat.totalCheatScore(), 0)
    })

    void it('should return the median cheat score of all solves', () => {
      const challenge1: Challenge = { key: 'loginAdminChallenge', difficulty: 1 } as any
      const challenge2: Challenge = { key: 'weakPasswordChallenge', difficulty: 1 } as any
      const challenge3: Challenge = { key: 'missingEncodingChallenge', difficulty: 1 } as any

      antiCheat.calculateCheatScore(challenge1) // score 0 (first solve after seed)
      antiCheat.calculateCheatScore(challenge2) // score 0 (tightly coupled)
      antiCheat.calculateCheatScore(challenge3) // score > 0 (unrelated)

      const totalScore = antiCheat.totalCheatScore()
      assert.ok(totalScore >= 0 && totalScore <= 1)
    })
  })

  void describe('checkForPreSolveInteractions', () => {
    void it('should mark interaction as true if URL matches a fragment', async () => {
      const challenge: Challenge = { key: 'directoryListingChallenge', difficulty: 1 } as any

      const scoreWithoutInteraction = antiCheat.calculateCheatScore(challenge)
      assert.strictEqual(scoreWithoutInteraction, 1, 'Score without interaction should be 1.0 (maximum)')

      antiCheat.reset()

      const req: any = { url: '/ftp' }
      const res: any = {}
      const next = () => {}
      antiCheat.checkForPreSolveInteractions()(req, res, next)

      await new Promise(resolve => setTimeout(resolve, 100))
      const scoreWithInteraction = antiCheat.calculateCheatScore(challenge)

      assert.ok(scoreWithInteraction < scoreWithoutInteraction, `Score with interaction (${scoreWithInteraction}) should be lower than without (${scoreWithoutInteraction})`)
    })
  })

  void describe('checkForSourceFileOverlap', () => {
    void it('should not flag short submissions as cheating', () => {
      const result = antiCheat.checkForSourceFileOverlap('knownVulnerableComponentChallenge', '"sanitize-html": "1.4.2",')
      assert.strictEqual(result, false)
    })

    void it('should not flag submissions for challenges without source file mapping', () => {
      const result = antiCheat.checkForSourceFileOverlap('someUnknownChallenge', 'a'.repeat(200))
      assert.strictEqual(result, false)
    })

    void it('should flag 1:1 copy-paste of package.json.bak as cheating', () => {
      const sourceFile = fs.readFileSync(path.resolve('ftp/package.json.bak'), 'utf8')
      const result = antiCheat.checkForSourceFileOverlap('knownVulnerableComponentChallenge', sourceFile)
      assert.strictEqual(result, true)
    })

    void it('should not flag a partial submission from package.json.bak', () => {
      const partialChunk = `"dependencies": {
    "body-parser": "~1.18",
    "colors": "~1.1",
    "config": "~1.28",
    "cookie-parser": "~1.4",
    "cors": "~2.8",
    "dottie": "~2.0",
    "epilogue-js": "~0.7",
    "errorhandler": "~1.5",
    "express": "~4.16",
    "express-jwt": "0.1.3",
    "fs-extra": "~4.0",
    "glob": "~5.0",
    "sanitize-html": "1.4.2",
    "sequelize": "~4"
  }`
      const result = antiCheat.checkForSourceFileOverlap('knownVulnerableComponentChallenge', partialChunk)
      assert.strictEqual(result, false)
    })

    void it('should not flag a minimal correct answer', () => {
      const result = antiCheat.checkForSourceFileOverlap('knownVulnerableComponentChallenge', '"sanitize-html": "1.4.2"')
      assert.strictEqual(result, false)
    })

    void it('should flag 1:1 copy-paste of docker-compose.yml as cheating', () => {
      const sourceFile = fs.readFileSync(path.resolve('infrastructure/docker-compose.yml'), 'utf8')
      const result = antiCheat.checkForSourceFileOverlap('vulnerableDockerImageChallenge', sourceFile)
      assert.strictEqual(result, true)
    })

    void it('should use cache when loading same source file again', () => {
      antiCheat.checkForSourceFileOverlap('knownVulnerableComponentChallenge', 'a'.repeat(200)) // First load
      const result = antiCheat.checkForSourceFileOverlap('knownVulnerableComponentChallenge', 'a'.repeat(200)) // Second load (cache hit)
      assert.strictEqual(result, false)
    })
  })

  void describe('calculateCheatScore', () => {
    void it('should return cheat score of 1 if isCheating is true', () => {
      const challenge: Challenge = { key: 'localXssChallenge', difficulty: 1 } as any
      const score = antiCheat.calculateCheatScore(challenge, true)
      assert.equal(score, 1)
    })
  })

  void describe('calculateFindItCheatScore', () => {
    void it('should return 0 if no code snippet exists for challenge', async () => {
      const challenge: Challenge = { key: 'unknownChallenge', difficulty: 1 } as any
      const score = await antiCheat.calculateFindItCheatScore(challenge)
      assert.equal(score, 0)
    })

    void it('should return cheat score for challenge with code snippet', async () => {
      const challenge: Challenge = { key: 'scoreBoardChallenge', difficulty: 1 } as any
      const score = await antiCheat.calculateFindItCheatScore(challenge)
      assert.ok(score >= 0 && score <= 1)
    })

    void it('should return 0 instead of NaN when expected solve time is 0', async () => {
      const challenges = await codingChallengesModule.getCodeChallenges()
      challenges.set('zeroExpectedFindItChallenge', { snippet: '', vulnLines: [], neutralLines: [] })
      const OriginalDate = globalThis.Date
      const fixedNow = new OriginalDate('2026-01-01T00:00:00.000Z').getTime()
      class MockDate extends OriginalDate {
        constructor (value?: number | string | Date) {
          super(value ?? fixedNow)
        }
      }
      globalThis.Date = MockDate as DateConstructor
      try {
        antiCheat.reset()
        const score = await antiCheat.calculateFindItCheatScore({ key: 'zeroExpectedFindItChallenge', difficulty: 1 } as any)
        assert.strictEqual(score, 0)
        assert.strictEqual(Number.isNaN(antiCheat.totalCheatScore()), false)
      } finally {
        globalThis.Date = OriginalDate
        challenges.delete('zeroExpectedFindItChallenge')
      }
    })
  })

  void describe('calculateFixItCheatScore', () => {
    void it('should return cheat score for challenge with fixes', async () => {
      const challenge: Challenge = { key: 'scoreBoardChallenge', difficulty: 1 } as any
      const score = await antiCheat.calculateFixItCheatScore(challenge)
      assert.ok(score >= 0 && score <= 1)
    })

    void it('should return 0 instead of NaN when fewer than 2 fixes exist at same timestamp', async () => {
      const OriginalDate = globalThis.Date
      const fixedNow = new OriginalDate('2026-01-01T00:00:00.000Z').getTime()
      class MockDate extends OriginalDate {
        constructor (value?: number | string | Date) {
          super(value ?? fixedNow)
        }
      }
      globalThis.Date = MockDate as DateConstructor
      try {
        antiCheat.reset()
        const score = await antiCheat.calculateFixItCheatScore({ key: 'noFixesChallenge', difficulty: 1 } as any)
        assert.strictEqual(score, 0)
        assert.strictEqual(Number.isNaN(antiCheat.totalCheatScore()), false)
      } finally {
        globalThis.Date = OriginalDate
      }
    })
  })

  void describe('checkForIdenticalSolvedChallenge', () => {
    void it('should return false if challenge is not a coding challenge', async () => {
      const result = await antiCheat.checkForIdenticalSolvedChallenge({ key: 'nonCodingChallenge' })
      assert.strictEqual(result, false)
    })

    void it('should detect identical solved challenge and reduce time factor in calculateFindItCheatScore', async () => {
      const challenge1: Challenge = { key: 'localXssChallenge', difficulty: 1 } as any
      const challenge2: Challenge = { key: 'xssBonusChallenge', difficulty: 1 } as any

      await antiCheat.calculateFindItCheatScore(challenge1)
      const score = await antiCheat.calculateFindItCheatScore(challenge2)
      assert.ok(score >= 0 && score <= 1)
    })

    void it('should return false if coding challenge has no snippet', async () => {
      const challenges = await codingChallengesModule.getCodeChallenges()
      challenges.set('noSnippetChallenge', { snippet: '', vulnLines: [], neutralLines: [] })

      const result = await antiCheat.checkForIdenticalSolvedChallenge({ key: 'noSnippetChallenge' })
      assert.strictEqual(result, false)
    })

    void it('should return false when only an unrelated find it challenge is solved', async () => {
      const challenges = await codingChallengesModule.getCodeChallenges()
      challenges.set('sharedSnippetA', { snippet: 'const x = 1', vulnLines: [1], neutralLines: [] })
      challenges.set('sharedSnippetB', { snippet: 'const x = 1', vulnLines: [1], neutralLines: [] })
      challenges.set('unrelatedFindIt', { snippet: 'const y = 2', vulnLines: [1], neutralLines: [] })
      try {
        await antiCheat.calculateFindItCheatScore({ key: 'unrelatedFindIt', difficulty: 1 } as any)
        const result = await antiCheat.checkForIdenticalSolvedChallenge({ key: 'sharedSnippetA' })
        assert.strictEqual(result, false)

        await antiCheat.calculateFindItCheatScore({ key: 'sharedSnippetB', difficulty: 1 } as any)
        const resultAfterSibling = await antiCheat.checkForIdenticalSolvedChallenge({ key: 'sharedSnippetA' })
        assert.strictEqual(resultAfterSibling, true)
      } finally {
        challenges.delete('sharedSnippetA')
        challenges.delete('sharedSnippetB')
        challenges.delete('unrelatedFindIt')
      }
    })
  })

  void describe('loadSourceFile', () => {
    void it('should return empty string if source file cannot be read', () => {
      const originalReadFileSync = fs.readFileSync
      fs.readFileSync = () => { throw new Error('Mock error') }
      try {
        const result = antiCheat.checkForSourceFileOverlap('knownVulnerableComponentChallenge', 'a'.repeat(200))
        assert.strictEqual(result, false)
      } finally {
        fs.readFileSync = originalReadFileSync
      }
    })
  })

  void describe('reset', () => {
    void it('should reset solves and interactions', () => {
      const challenge: Challenge = { key: 'directoryListingChallenge', difficulty: 1 } as any
      antiCheat.checkForPreSolveInteractions()({ url: '/ftp' } as any, {}, () => {})

      antiCheat.calculateCheatScore(challenge)
      assert.ok(antiCheat.totalCheatScore() > 0, 'Total cheat score should be > 0 after a solve')

      antiCheat.reset()
      assert.strictEqual(antiCheat.totalCheatScore(), 0, 'Total cheat score should be 0 after reset')

      const scoreAfterReset = antiCheat.calculateCheatScore(challenge)
      assert.strictEqual(scoreAfterReset, 1, 'Score after reset should be 1.0 again because interactions were reset')
    })
  })
})
