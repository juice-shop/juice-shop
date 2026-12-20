import { type EnrichedChallenge } from '../types/enriched-challenge.model'

import sortBy from 'lodash-es/sortBy'

export function sortChallenges (
  challenges: EnrichedChallenge[]
): EnrichedChallenge[] {
  return sortBy(challenges, ['difficulty', 'tutorialOrder', 'name'])
}
