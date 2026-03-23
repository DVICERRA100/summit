import { ActivityEvent } from '../utils/profileStorage'

export type WeeklyChallengeType = 'view_count' | 'complete_count' | 'plan_count' | 'range_view_count' | 'continent_view_count'

export interface WeeklyChallenge {
  id: string
  title: string
  description: string
  type: WeeklyChallengeType
  target: number
  range?: string
  continent?: string
  actionLabel: string
}

export const WEEKLY_CHALLENGES: WeeklyChallenge[] = [
  {
    id: 'range-himalaya-explorer',
    title: 'Himalaya Week',
    description: 'Explore three Himalayan peaks this week to deepen your route intuition.',
    type: 'range_view_count',
    target: 3,
    range: 'Himalaya',
    actionLabel: 'Explore the range',
  },
  {
    id: 'continent-asia-scout',
    title: 'Asia Scout',
    description: 'View four peaks in Asia this week and build a broader expedition picture.',
    type: 'continent_view_count',
    target: 4,
    continent: 'Asia',
    actionLabel: 'Browse Asian summits',
  },
  {
    id: 'weekly-summit-log',
    title: 'Summit Streak',
    description: 'Log two completed summits this week to keep your climbing history moving.',
    type: 'complete_count',
    target: 2,
    actionLabel: 'Log a summit',
  },
  {
    id: 'weekly-plan-builder',
    title: 'Plan Builder',
    description: 'Save or update two expedition drafts this week to keep future climbs in motion.',
    type: 'plan_count',
    target: 2,
    actionLabel: 'Open the planner',
  },
  {
    id: 'weekly-explorer',
    title: 'Explorer Circuit',
    description: 'View five distinct peaks this week and widen your mountain shortlist.',
    type: 'view_count',
    target: 5,
    actionLabel: 'Explore new peaks',
  },
]

export function getWeekKey(date: Date = new Date()): string {
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const day = utc.getUTCDay() || 7
  utc.setUTCDate(utc.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1))
  const week = Math.ceil((((utc.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  return `${utc.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

export function getChallengeForWeek(weekKey: string): WeeklyChallenge {
  let hash = 0
  for (let i = 0; i < weekKey.length; i++) {
    hash = (hash * 31 + weekKey.charCodeAt(i)) >>> 0
  }

  return WEEKLY_CHALLENGES[hash % WEEKLY_CHALLENGES.length]
}

export function isActivityInWeek(event: ActivityEvent, weekKey: string): boolean {
  const timestamp = Date.parse(event.at)
  if (Number.isNaN(timestamp)) return false
  return getWeekKey(new Date(timestamp)) === weekKey
}

export function getWeeklyChallengeProgress(challenge: WeeklyChallenge, weekKey: string, activityLog: ActivityEvent[], mountainMeta: Record<string, { range: string; continent: string }>): number {
  const weeklyEvents = activityLog.filter(event => isActivityInWeek(event, weekKey))

  switch (challenge.type) {
    case 'view_count':
      return new Set(
        weeklyEvents
          .filter(event => event.type === 'mountain_viewed' && typeof event.mountainId === 'string')
          .map(event => event.mountainId as string)
      ).size
    case 'complete_count':
      return weeklyEvents.filter(event => event.type === 'summit_completed').length
    case 'plan_count':
      return weeklyEvents.filter(event => event.type === 'expedition_saved').length
    case 'range_view_count':
      return new Set(
        weeklyEvents
          .filter(event => event.type === 'mountain_viewed' && typeof event.mountainId === 'string')
          .filter(event => mountainMeta[event.mountainId as string]?.range === challenge.range)
          .map(event => event.mountainId as string)
      ).size
    case 'continent_view_count':
      return new Set(
        weeklyEvents
          .filter(event => event.type === 'mountain_viewed' && typeof event.mountainId === 'string')
          .filter(event => mountainMeta[event.mountainId as string]?.continent === challenge.continent)
          .map(event => event.mountainId as string)
      ).size
    default:
      return 0
  }
}
