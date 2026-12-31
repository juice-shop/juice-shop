import { type Challenge } from '../../../shared/models/challenge.model'

export interface EnrichedChallenge extends Challenge {
  originalDescription: string
  hintText: string
  nextHint: number
  hintsUnlocked: number
  hintsAvailable: number
  tagList: string[]
}
