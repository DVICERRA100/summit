import { CollectionProgress } from './collectionUtils'
import { WeeklyChallenge } from '../data/weeklyChallenges'
import { Mountain } from '../data/mountains'

export type RewardKind =
  | 'weekly_challenge_complete'
  | 'collection_complete'
  | 'new_highest_summit'
  | 'new_continent'

export type RewardTone = 'emerald' | 'violet' | 'amber' | 'sky'

export interface RewardEvent {
  id: string
  kind: RewardKind
  title: string
  description: string
  tone: RewardTone
  priority: number
}

interface SummitRewardContext {
  mountain: Mountain
  challenge: WeeklyChallenge
  previousChallengeProgress: number
  nextChallengeProgress: number
  previousCollectionProgress: CollectionProgress[]
  nextCollectionProgress: CollectionProgress[]
  isNewHighest: boolean
  isNewContinent: boolean
}

export function getWeeklyChallengeCompletionReward(challenge: WeeklyChallenge): RewardEvent {
  return {
    id: `reward-challenge-${challenge.id}`,
    kind: 'weekly_challenge_complete',
    title: `${challenge.title} complete`,
    description: 'This week’s goal is locked in. Keep the momentum going with your next summit.',
    tone: 'violet',
    priority: 100,
  }
}

export function getSummitRewards({
  mountain,
  challenge,
  previousChallengeProgress,
  nextChallengeProgress,
  previousCollectionProgress,
  nextCollectionProgress,
  isNewHighest,
  isNewContinent,
}: SummitRewardContext): RewardEvent[] {
  const rewards: RewardEvent[] = []

  if (previousChallengeProgress < challenge.target && nextChallengeProgress >= challenge.target) {
    rewards.push(getWeeklyChallengeCompletionReward(challenge))
  }

  nextCollectionProgress.forEach(progress => {
    const previous = previousCollectionProgress.find(item => item.collection.id === progress.collection.id)
    if (progress.completedCount >= progress.totalCount && (previous?.completedCount ?? 0) < progress.totalCount) {
      rewards.push({
        id: `reward-collection-${progress.collection.id}`,
        kind: 'collection_complete',
        title: `${progress.collection.name} finished`,
        description: `${mountain.name} completed this curated collection.`,
        tone: 'amber',
        priority: 90,
      })
    }
  })

  if (isNewHighest) {
    rewards.push({
      id: `reward-highest-${mountain.id}`,
      kind: 'new_highest_summit',
      title: 'New personal high point',
      description: `${mountain.name} is now your highest logged summit.`,
      tone: 'sky',
      priority: 70,
    })
  }

  if (isNewContinent) {
    rewards.push({
      id: `reward-continent-${mountain.continent.toLowerCase()}`,
      kind: 'new_continent',
      title: 'New continent logged',
      description: `${mountain.continent} is now part of your climbing history.`,
      tone: 'emerald',
      priority: 60,
    })
  }

  return rewards.sort((a, b) => b.priority - a.priority)
}

export function getPrimaryReward(rewards: RewardEvent[]): RewardEvent | null {
  return rewards.length > 0 ? [...rewards].sort((a, b) => b.priority - a.priority)[0] : null
}
