const FAVORITES_KEY = 'summit-favorites'
const RECENT_VIEWS_KEY = 'summit-recent'
const PROFILE_METADATA_KEY = 'summit-profile'
const WEEKLY_CHALLENGE_KEY = 'summit-weekly-challenge'
const ACTIVITY_LOG_KEY = 'summit-activity-log'
const JOURNAL_PREFIX = 'summit-journal-'
const MAX_RECENT_VIEWS = 12
const MAX_ACTIVITY_EVENTS = 250

export interface RecentMountainView {
  mountainId: string
  viewedAt: string
}

export interface ProfileMetadata {
  createdAt: string
  lastActiveAt: string
  lastViewedMountainId: string | null
}

export interface WeeklyChallengeState {
  challengeId: string | null
  weekKey: string | null
  startedAt: string | null
  updatedAt: string | null
  progress: number
  target: number
  completedAt: string | null
}

export type ActivityEventType = 'mountain_viewed' | 'summit_completed' | 'expedition_saved' | 'journal_saved'

export interface ActivityEvent {
  id: string
  type: ActivityEventType
  mountainId: string | null
  at: string
}

export interface MountainJournalEntry {
  id: string
  mountainId: string
  climbedOn: string
  routeName: string
  notes: string
  photoUrl: string
  difficultyRating: number
  createdAt: string
  updatedAt: string
}

const DEFAULT_WEEKLY_CHALLENGE_STATE: WeeklyChallengeState = {
  challengeId: null,
  weekKey: null,
  startedAt: null,
  updatedAt: null,
  progress: 0,
  target: 0,
  completedAt: null,
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore write failures so the app remains usable in restricted environments.
  }
}

export function loadFavoriteIds(): Set<string> {
  const favoriteIds = readJson<string[]>(FAVORITES_KEY, [])
  return new Set(favoriteIds.filter(id => typeof id === 'string'))
}

export function saveFavoriteIds(favoriteIds: Set<string>): void {
  writeJson(FAVORITES_KEY, [...favoriteIds])
}

export function toggleFavoriteId(mountainId: string): Set<string> {
  const next = loadFavoriteIds()
  if (next.has(mountainId)) next.delete(mountainId)
  else next.add(mountainId)
  saveFavoriteIds(next)
  return next
}

export function loadRecentViews(): RecentMountainView[] {
  const recentViews = readJson<RecentMountainView[]>(RECENT_VIEWS_KEY, [])
  return recentViews
    .filter(view => typeof view?.mountainId === 'string' && typeof view?.viewedAt === 'string')
    .slice(0, MAX_RECENT_VIEWS)
}

export function saveRecentViews(recentViews: RecentMountainView[]): void {
  writeJson(RECENT_VIEWS_KEY, recentViews.slice(0, MAX_RECENT_VIEWS))
}

export function pushRecentView(mountainId: string, viewedAt: string = new Date().toISOString()): RecentMountainView[] {
  const recentViews = loadRecentViews().filter(view => view.mountainId !== mountainId)
  const next = [{ mountainId, viewedAt }, ...recentViews].slice(0, MAX_RECENT_VIEWS)
  saveRecentViews(next)
  return next
}

export function loadProfileMetadata(): ProfileMetadata {
  const now = new Date().toISOString()
  const metadata = readJson<Partial<ProfileMetadata>>(PROFILE_METADATA_KEY, {})

  return {
    createdAt: typeof metadata.createdAt === 'string' ? metadata.createdAt : now,
    lastActiveAt: typeof metadata.lastActiveAt === 'string' ? metadata.lastActiveAt : now,
    lastViewedMountainId: typeof metadata.lastViewedMountainId === 'string' ? metadata.lastViewedMountainId : null,
  }
}

export function saveProfileMetadata(metadata: ProfileMetadata): void {
  writeJson(PROFILE_METADATA_KEY, metadata)
}

export function touchProfileActivity(at: string = new Date().toISOString()): ProfileMetadata {
  const metadata = loadProfileMetadata()
  const next = { ...metadata, lastActiveAt: at }
  saveProfileMetadata(next)
  return next
}

export function rememberLastViewedMountain(mountainId: string, viewedAt: string = new Date().toISOString()): ProfileMetadata {
  const metadata = loadProfileMetadata()
  const next = {
    ...metadata,
    lastActiveAt: viewedAt,
    lastViewedMountainId: mountainId,
  }
  saveProfileMetadata(next)
  return next
}

export function loadWeeklyChallengeState(): WeeklyChallengeState {
  const state = readJson<Partial<WeeklyChallengeState>>(WEEKLY_CHALLENGE_KEY, DEFAULT_WEEKLY_CHALLENGE_STATE)

  return {
    challengeId: typeof state.challengeId === 'string' ? state.challengeId : null,
    weekKey: typeof state.weekKey === 'string' ? state.weekKey : null,
    startedAt: typeof state.startedAt === 'string' ? state.startedAt : null,
    updatedAt: typeof state.updatedAt === 'string' ? state.updatedAt : null,
    progress: typeof state.progress === 'number' ? state.progress : 0,
    target: typeof state.target === 'number' ? state.target : 0,
    completedAt: typeof state.completedAt === 'string' ? state.completedAt : null,
  }
}

export function saveWeeklyChallengeState(state: WeeklyChallengeState): void {
  writeJson(WEEKLY_CHALLENGE_KEY, state)
}

export function clearWeeklyChallengeState(): void {
  writeJson(WEEKLY_CHALLENGE_KEY, DEFAULT_WEEKLY_CHALLENGE_STATE)
}

export function loadActivityLog(): ActivityEvent[] {
  const events = readJson<ActivityEvent[]>(ACTIVITY_LOG_KEY, [])
  return events
    .filter(event =>
      typeof event?.id === 'string' &&
      typeof event?.type === 'string' &&
      (typeof event?.mountainId === 'string' || event?.mountainId === null) &&
      typeof event?.at === 'string'
    )
    .slice(0, MAX_ACTIVITY_EVENTS)
}

export function saveActivityLog(events: ActivityEvent[]): void {
  writeJson(ACTIVITY_LOG_KEY, events.slice(0, MAX_ACTIVITY_EVENTS))
}

export function pushActivityEvent(type: ActivityEventType, mountainId: string | null = null, at: string = new Date().toISOString()): ActivityEvent[] {
  const nextEvent: ActivityEvent = {
    id: `${type}-${mountainId ?? 'none'}-${at}`,
    type,
    mountainId,
    at,
  }

  const next = [nextEvent, ...loadActivityLog()].slice(0, MAX_ACTIVITY_EVENTS)
  saveActivityLog(next)
  return next
}

function getJournalKey(mountainId: string): string {
  return `${JOURNAL_PREFIX}${mountainId}`
}

export function loadMountainJournalEntries(mountainId: string): MountainJournalEntry[] {
  const entries = readJson<MountainJournalEntry[]>(getJournalKey(mountainId), [])
  return entries
    .filter(entry =>
      typeof entry?.id === 'string' &&
      typeof entry?.mountainId === 'string' &&
      typeof entry?.climbedOn === 'string' &&
      typeof entry?.routeName === 'string' &&
      typeof entry?.notes === 'string' &&
      (typeof entry?.photoUrl === 'string' || typeof entry?.photoUrl === 'undefined') &&
      typeof entry?.difficultyRating === 'number' &&
      typeof entry?.createdAt === 'string' &&
      typeof entry?.updatedAt === 'string'
    )
    .map(entry => ({
      ...entry,
      photoUrl: typeof entry.photoUrl === 'string' ? entry.photoUrl : '',
    }))
    .sort((a, b) => Date.parse(b.climbedOn) - Date.parse(a.climbedOn))
}

export function saveMountainJournalEntry(entry: MountainJournalEntry): MountainJournalEntry[] {
  const existing = loadMountainJournalEntries(entry.mountainId)
  const next = [entry, ...existing.filter(item => item.id !== entry.id)]
    .sort((a, b) => Date.parse(b.climbedOn) - Date.parse(a.climbedOn))

  writeJson(getJournalKey(entry.mountainId), next)
  return next
}

export function deleteMountainJournalEntry(mountainId: string, entryId: string): MountainJournalEntry[] {
  const next = loadMountainJournalEntries(mountainId).filter(entry => entry.id !== entryId)
  writeJson(getJournalKey(mountainId), next)
  return next
}

export function loadAllMountainJournalEntries(): MountainJournalEntry[] {
  try {
    const entries: MountainJournalEntry[] = []

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key || !key.startsWith(JOURNAL_PREFIX)) continue

      const rawEntries = readJson<MountainJournalEntry[]>(key, [])
      rawEntries.forEach(entry => {
        if (
          typeof entry?.id === 'string' &&
          typeof entry?.mountainId === 'string' &&
          typeof entry?.climbedOn === 'string' &&
          typeof entry?.routeName === 'string' &&
          typeof entry?.notes === 'string' &&
          (typeof entry?.photoUrl === 'string' || typeof entry?.photoUrl === 'undefined') &&
          typeof entry?.difficultyRating === 'number' &&
          typeof entry?.createdAt === 'string' &&
          typeof entry?.updatedAt === 'string'
        ) {
          entries.push({
            ...entry,
            photoUrl: typeof entry.photoUrl === 'string' ? entry.photoUrl : '',
          })
        }
      })
    }

    return entries.sort((a, b) => Date.parse(b.climbedOn) - Date.parse(a.climbedOn))
  } catch {
    return []
  }
}
