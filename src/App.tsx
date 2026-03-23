import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { CameraControls, Environment } from '@react-three/drei'
import { Vector3 } from 'three'
import { Globe } from './components/Globe'
import { Plus, Minus, X, Mountain as MountainIcon, Trophy, ChevronRight, ChevronDown, Crown, Search, Star, User, SlidersHorizontal, Layers3 } from 'lucide-react'
import { MOUNTAINS, Mountain } from './data/mountains'
import { latLngToVector3 } from './utils/math'
import { LeaderboardCard } from './components/LeaderboardCard'
import { GLOBAL_LEADERBOARDS, getMountainLeaderboard } from './data/leaderboards'
import { ExpeditionPlanner } from './components/ExpeditionPlanner'
import {
  loadFavoriteIds,
  saveFavoriteIds,
  pushRecentView,
  touchProfileActivity,
  rememberLastViewedMountain,
  loadProfileMetadata,
  ProfileMetadata,
  loadRecentViews,
  RecentMountainView,
  loadActivityLog,
  ActivityEvent,
  MountainJournalEntry,
  loadMountainJournalEntries,
  loadAllMountainJournalEntries,
  saveMountainJournalEntry,
  loadWeeklyChallengeState,
  WeeklyChallengeState,
  saveWeeklyChallengeState,
  pushActivityEvent,
} from './utils/profileStorage'
import { loadExpeditionDrafts, ExpeditionDraftSummary } from './utils/expeditionStorage'
import { buildProfileStats } from './utils/profileStats'
import { ProfilePanel } from './components/ProfilePanel'
import { COLLECTIONS } from './data/collections'
import { getClosestCollections, getCollectionsForMountain, getCollectionProgress } from './utils/collectionUtils'
import { CompletionToast, CompletionCelebration } from './components/CompletionToast'
import { JourneyHubCard } from './components/JourneyHubCard'
import { type JournalEntryDraft } from './components/MountainJournal'
import { NextActionPrompt, NextActionPromptData } from './components/NextActionPrompt'
import { getChallengeForWeek, getWeekKey, getWeeklyChallengeProgress } from './data/weeklyChallenges'
import { getRecommendedMountains } from './utils/recommendations'
import { ExpeditionPlan } from './types/expedition'
import { getSummitRewards, getWeeklyChallengeCompletionReward, RewardEvent } from './utils/rewardUtils'
import { RewardModal } from './components/RewardModal'
import { JournalHistoryPanel } from './components/JournalHistoryPanel'
import { SetDetailPanel } from './components/SetDetailPanel'
import { BadgeTrackerModal } from './components/BadgeTrackerModal'
import { MountainDetailPanel } from './components/MountainDetailPanel'
import {
  buildCollectionBadgeCards,
  buildLeaderboardAchievementBadges,
  buildTrackerBadgeDetail,
  TrackerBadgeSelection,
} from './utils/badgeTracker'
import { buildCompactMountainLeaderboard, getFeaturedUserTitle } from './utils/mountainLeaderboard'
import {
  DEFAULT_GRAPHICS_PREFERENCES,
  ElevationRangeOption,
  ElevationRangeValue,
  getCollectionAccent,
  getElevationTierStyle,
  getSearchEmptyStateCopy,
  isMountainInElevationRange,
  loadGraphicsPreferences,
  saveGraphicsPreferences,
  SearchSourceFilter,
} from './utils/ui'

function CameraRig({ selectedMountain, focusTarget, cameraResetKey }: { selectedMountain: Mountain | null; focusTarget: { lat: number; lng: number } | null; cameraResetKey: number }) {
  const controlsRef = useRef<CameraControls>(null)
  const isDragging = useRef(false)
  
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.mouseButtons.right = 0
      controlsRef.current.mouseButtons.middle = 0
      controlsRef.current.touches.two = 0
      controlsRef.current.touches.three = 0
    }
  }, [])

  useEffect(() => {
    if (!controlsRef.current || cameraResetKey === 0) return
    const resetDistance = typeof window !== 'undefined' && window.innerWidth < 640 ? 30 : 15
    controlsRef.current.setLookAt(0, 0, resetDistance, 0, 0, 0, true)
  }, [cameraResetKey])

  useFrame((_, delta) => {
    if (controlsRef.current) {
      if (selectedMountain || focusTarget) {
        const GLOBE_RADIUS = 5
        const GLOBE_ROTATION = Math.PI / 2
        const Y_AXIS = new Vector3(0, 1, 0)
        const target = selectedMountain ?? focusTarget
        if (!target) return

        const surfacePoint = latLngToVector3(target.lat, target.lng, GLOBE_RADIUS)
        surfacePoint.applyAxisAngle(Y_AXIS, GLOBE_ROTATION)
        
        const cameraPos = surfacePoint.clone().normalize().multiplyScalar(GLOBE_RADIUS + 6.1)
        
        controlsRef.current.setLookAt(
          cameraPos.x, cameraPos.y, cameraPos.z,
          surfacePoint.x, surfacePoint.y, surfacePoint.z,
          true
        )
      } else if (!isDragging.current) {
        controlsRef.current.setTarget(0, 0, 0, true)
        controlsRef.current.azimuthAngle -= delta * 0.05
      }
    }
  })

  return (
    <CameraControls 
      ref={controlsRef} 
      minDistance={6} 
      maxDistance={30} 
      onStart={() => { isDragging.current = true }}
      onEnd={() => { isDragging.current = false }}
    />
  )
}

function loadCompleted(): Set<string> {
  try {
    const data = localStorage.getItem('summit-completed')
    return data ? new Set(JSON.parse(data)) : new Set()
  } catch { return new Set() }
}
function saveCompleted(ids: Set<string>) {
  localStorage.setItem('summit-completed', JSON.stringify([...ids]))
}

export default function App() {
  const challengeCompletionRef = useRef(false)
  const searchControlsRef = useRef<HTMLDivElement>(null)
  const settingsControlsRef = useRef<HTMLDivElement>(null)
  const initialGraphicsPreferences = useMemo(() => loadGraphicsPreferences(), [])
  const [polygonDetail, setPolygonDetail] = useState(initialGraphicsPreferences.polygonDetail)
  const [elevationRange, setElevationRange] = useState<ElevationRangeValue>(initialGraphicsPreferences.elevationRange)
  const [selectedMountain, setSelectedMountain] = useState<Mountain | null>(null)
  const [selectedMountainGroup, setSelectedMountainGroup] = useState<Mountain[] | null>(null)
  const [completedIds, setCompletedIds] = useState<Set<string>>(loadCompleted)
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(loadFavoriteIds)
  const [profileMetadata, setProfileMetadata] = useState<ProfileMetadata>(loadProfileMetadata)
  const [recentViews, setRecentViews] = useState<RecentMountainView[]>(loadRecentViews)
  const [activityLog, setActivityLog] = useState<ActivityEvent[]>(loadActivityLog)
  const [weeklyChallengeState, setWeeklyChallengeState] = useState<WeeklyChallengeState>(loadWeeklyChallengeState)
  const [journalEntries, setJournalEntries] = useState<MountainJournalEntry[]>([])
  const [expeditionDrafts, setExpeditionDrafts] = useState<ExpeditionDraftSummary[]>(loadExpeditionDrafts)
  const [showTracker, setShowTracker] = useState(false)
  const [cloudOpacity, setCloudOpacity] = useState(initialGraphicsPreferences.cloudOpacity)
  const [cloudDensity, setCloudDensity] = useState(initialGraphicsPreferences.cloudDensity)
  const [cloudSpeed, setCloudSpeed] = useState(initialGraphicsPreferences.cloudSpeed)
  const [brightness, setBrightness] = useState(initialGraphicsPreferences.brightness)
  const [geometryBlendAmount, setGeometryBlendAmount] = useState(initialGraphicsPreferences.geometryBlendAmount)
  
  const [isSimplified, setIsSimplified] = useState(initialGraphicsPreferences.isSimplified)
  const [isBlended, setIsBlended] = useState(initialGraphicsPreferences.isBlended)
  const [isSmoothShaded, setIsSmoothShaded] = useState(initialGraphicsPreferences.isSmoothShaded)
  
  // Leaderboard States
  const [showGlobalLeaderboard, setShowGlobalLeaderboard] = useState(false)
  const [showProfilePanel, setShowProfilePanel] = useState(false)
  const [showJournalHistory, setShowJournalHistory] = useState(false)
  const [completionCelebration, setCompletionCelebration] = useState<CompletionCelebration | null>(null)
  const [activeRewards, setActiveRewards] = useState<RewardEvent[] | null>(null)
  const [nextActionPrompt, setNextActionPrompt] = useState<NextActionPromptData | null>(null)
  const [globalCategory, setGlobalCategory] = useState<keyof typeof GLOBAL_LEADERBOARDS>('most_summits')
  const [mountainRankCategory, setMountainRankCategory] = useState<'fkt' | 'most_ascents'>('fkt')
  const [showExpeditionPlanner, setShowExpeditionPlanner] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [searchSourceFilter, setSearchSourceFilter] = useState<SearchSourceFilter>('all')
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null)
  const [showCollapsedCollectionMenu, setShowCollapsedCollectionMenu] = useState(false)
  const [mobilePanel, setMobilePanel] = useState<'search' | 'journey' | 'view' | null>(null)
  const [showGraphicsPanel, setShowGraphicsPanel] = useState(false)
  const [cameraResetKey, setCameraResetKey] = useState(0)
  const [setDetailCollectionId, setSetDetailCollectionId] = useState<string | null>(null)
  const [selectedTrackerBadge, setSelectedTrackerBadge] = useState<TrackerBadgeSelection | null>(null)

  const elevationRanges = useMemo<ElevationRangeOption[]>(() => ([
    { label: 'All Peaks', shortLabel: 'All', min: 0, max: null, previewElevation: 9000 },
    { label: '10k - 12k', shortLabel: '10k-12k', min: 10000, max: 12000, previewElevation: 11000 },
    { label: '12k - 14k', shortLabel: '12k-14k', min: 12000, max: 14000, previewElevation: 13000 },
    { label: '14k - 20k', shortLabel: '14k-20k', min: 14000, max: 20000, previewElevation: 16000 },
    { label: '20k - 26k', shortLabel: '20k-26k', min: 20000, max: 26000, previewElevation: 22000 },
    { label: '26k+ (8000ers)', shortLabel: '26k+', min: 26000, max: null, previewElevation: 28000 },
  ]), [])
  const currentWeekKey = useMemo(() => getWeekKey(), [])
  const mountainMeta = useMemo(() => {
    return Object.fromEntries(MOUNTAINS.map(mountain => [
      mountain.id,
      { range: mountain.range, continent: mountain.continent },
    ]))
  }, [])

  const increaseDetail = () => setPolygonDetail(p => Math.min(p + 5, 150))
  const decreaseDetail = () => setPolygonDetail(p => Math.max(p - 5, 40))

  const collectionMap = useMemo(() => {
    const map = new Map<string, typeof COLLECTIONS>()
    MOUNTAINS.forEach(mountain => {
      map.set(mountain.id, getCollectionsForMountain(COLLECTIONS, mountain.id))
    })
    return map
  }, [])

  const collectionIdToMountainIds = useMemo(() => (
    Object.fromEntries(COLLECTIONS.map(collection => [collection.id, new Set(collection.mountainIds)]))
  ), [])

  const activeCollection = useMemo(
    () => activeCollectionId ? COLLECTIONS.find(collection => collection.id === activeCollectionId) ?? null : null,
    [activeCollectionId]
  )
  const setDetailCollection = useMemo(
    () => setDetailCollectionId ? COLLECTIONS.find(collection => collection.id === setDetailCollectionId) ?? null : null,
    [setDetailCollectionId]
  )
  const activeCollectionProgress = useMemo(
    () => activeCollection ? getCollectionProgress(activeCollection, completedIds) : null,
    [activeCollection, completedIds]
  )
  const setDetailCollectionProgress = useMemo(
    () => setDetailCollection ? getCollectionProgress(setDetailCollection, completedIds) : null,
    [completedIds, setDetailCollection]
  )
  const activeCollectionMountains = useMemo(
    () => activeCollection
      ? activeCollection.mountainIds
          .map(id => MOUNTAINS.find(mountain => mountain.id === id))
          .filter((mountain): mountain is Mountain => Boolean(mountain))
      : [],
    [activeCollection]
  )
  const activeCollectionNextMountain = useMemo(
    () => activeCollectionMountains.find(mountain => !completedIds.has(mountain.id)) ?? null,
    [activeCollectionMountains, completedIds]
  )
  const setDetailCollectionMountains = useMemo(
    () => setDetailCollection
      ? setDetailCollection.mountainIds
          .map(id => MOUNTAINS.find(mountain => mountain.id === id))
          .filter((mountain): mountain is Mountain => Boolean(mountain))
      : [],
    [setDetailCollection]
  )
  const collectionMembershipById = useMemo(
    () => Object.fromEntries(MOUNTAINS.map(mountain => [mountain.id, (collectionMap.get(mountain.id) ?? []).map(collection => collection.id)])),
    [collectionMap]
  )

  const visibleMountains = MOUNTAINS.filter(m => {
    if (m.elevation < elevationRange.min) return false
    if (elevationRange.max !== null && m.elevation >= elevationRange.max) return false
    if (activeCollectionId && !collectionIdToMountainIds[activeCollectionId]?.has(m.id)) return false
    return true
  })

  const toggleCompleted = useCallback((id: string) => {
    setCompletedIds(prev => {
      const next = new Set(prev)
      const isCompleting = !next.has(id)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      saveCompleted(next)

      if (isCompleting) {
        const mountain = MOUNTAINS.find(item => item.id === id)
        if (mountain) {
          const currentChallenge = getChallengeForWeek(currentWeekKey)
          const previousStats = buildProfileStats(MOUNTAINS, prev, favoriteIds)
          const nextStats = buildProfileStats(MOUNTAINS, next, favoriteIds)
          const previousChallengeProgress = getWeeklyChallengeProgress(currentChallenge, currentWeekKey, activityLog, mountainMeta)
          const nextActivityLog = pushActivityEvent('summit_completed', mountain.id)
          const nextChallengeProgress = getWeeklyChallengeProgress(currentChallenge, currentWeekKey, nextActivityLog, mountainMeta)
          const relatedCollections = getCollectionsForMountain(COLLECTIONS, id)
          const previousCollectionProgress = relatedCollections.map(collection => getCollectionProgress(collection, prev))
          const nextCollectionProgress = relatedCollections
            .map(collection => getCollectionProgress(collection, next))
          const collectionHighlights = nextCollectionProgress
            .sort((a, b) => b.completionRate - a.completionRate)
            .slice(0, 2)
          const rewards = getSummitRewards({
            mountain,
            challenge: currentChallenge,
            previousChallengeProgress,
            nextChallengeProgress,
            previousCollectionProgress,
            nextCollectionProgress,
            isNewHighest: nextStats.highestCompletedMountain?.id === mountain.id && previousStats.highestCompletedMountain?.id !== mountain.id,
            isNewContinent: !previousStats.completedContinents.includes(mountain.continent) && nextStats.completedContinents.includes(mountain.continent),
          })
          const recommendedNext = getRecommendedMountains({
            selectedMountain: mountain,
            mountains: MOUNTAINS,
            completedIds: next,
            favoriteIds,
            collections: COLLECTIONS,
            recentMountainIds: recentViews.map(view => view.mountainId),
            limit: 1,
          })[0]

          setActivityLog(nextActivityLog)
          setCompletionCelebration({
            mountain,
            stats: nextStats,
            collectionHighlights,
            isNewHighest: nextStats.highestCompletedMountain?.id === mountain.id && previousStats.highestCompletedMountain?.id !== mountain.id,
            isNewContinent: !previousStats.completedContinents.includes(mountain.continent) && nextStats.completedContinents.includes(mountain.continent),
            rewards,
          })
          if (rewards.length > 0) {
            setActiveRewards(rewards)
          }

          if (recommendedNext) {
            setNextActionPrompt({
              id: `summit-${mountain.id}-${Date.now()}`,
              eyebrow: 'Next Up',
              title: `Try ${recommendedNext.mountain.name} next`,
              description: `${recommendedNext.reason} keeps your momentum moving after ${mountain.name}.`,
              actionLabel: 'Open recommendation',
              actionType: 'open_mountain',
              mountainId: recommendedNext.mountain.id,
            })
          }
        }
      }

      return next
    })
  }, [activityLog, currentWeekKey, favoriteIds, mountainMeta, recentViews])

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      saveFavoriteIds(next)
      return next
    })
  }, [])

  const handleMarkerSelect = useCallback((mountains: Mountain[]) => {
    setMobilePanel(null)
    if (mountains.length === 1) {
      setSelectedMountainGroup(null)
      setSelectedMountain(mountains[0])
      return
    }

    setSelectedMountain(null)
    setSelectedMountainGroup([...mountains].sort((a, b) => b.elevation - a.elevation))
  }, [])

  const openMountain = useCallback((mountain: Mountain) => {
    setSelectedMountainGroup(null)
    setSelectedMountain(mountain)
    setShowSearch(false)
    setMobilePanel(null)
    setNextActionPrompt(null)
  }, [])

  const openMountainFromSearch = useCallback((mountain: Mountain) => {
    openMountain(mountain)
    setSearchQuery('')
  }, [openMountain])

  const toggleCollectionFilter = useCallback((collectionId: string) => {
    setActiveCollectionId(current => current === collectionId ? null : collectionId)
    setShowCollapsedCollectionMenu(false)
  }, [])

  const openCollectionDetail = useCallback((collectionId: string) => {
    setActiveCollectionId(collectionId)
    setSetDetailCollectionId(collectionId)
    setShowCollapsedCollectionMenu(false)
    setShowSearch(false)
    setMobilePanel(null)
  }, [])

  const resetSearchFilters = useCallback(() => {
    setSearchSourceFilter('all')
    setElevationRange(DEFAULT_GRAPHICS_PREFERENCES.elevationRange)
    setActiveCollectionId(null)
  }, [])

  const resetGraphicsSettings = useCallback(() => {
    setPolygonDetail(DEFAULT_GRAPHICS_PREFERENCES.polygonDetail)
    setElevationRange(DEFAULT_GRAPHICS_PREFERENCES.elevationRange)
    setCloudOpacity(DEFAULT_GRAPHICS_PREFERENCES.cloudOpacity)
    setCloudDensity(DEFAULT_GRAPHICS_PREFERENCES.cloudDensity)
    setCloudSpeed(DEFAULT_GRAPHICS_PREFERENCES.cloudSpeed)
    setBrightness(DEFAULT_GRAPHICS_PREFERENCES.brightness)
    setGeometryBlendAmount(DEFAULT_GRAPHICS_PREFERENCES.geometryBlendAmount)
    setIsSimplified(DEFAULT_GRAPHICS_PREFERENCES.isSimplified)
    setIsBlended(DEFAULT_GRAPHICS_PREFERENCES.isBlended)
    setIsSmoothShaded(DEFAULT_GRAPHICS_PREFERENCES.isSmoothShaded)
  }, [])

  const closeSelectedMountain = useCallback(() => {
    setSelectedMountain(null)
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setCameraResetKey(key => key + 1)
    }
  }, [])

  const closeSelectedMountainGroup = useCallback(() => {
    setSelectedMountainGroup(null)
    setCameraResetKey(key => key + 1)
  }, [])

  const resumeExpeditionDraft = useCallback((mountainId: string) => {
    const mountain = MOUNTAINS.find(item => item.id === mountainId)
    if (!mountain) return
    setSelectedMountainGroup(null)
    setSelectedMountain(mountain)
    setShowExpeditionPlanner(true)
    setShowSearch(false)
    setMobilePanel(null)
    setNextActionPrompt(null)
  }, [])

  const handleWeeklyChallengeAction = useCallback(() => {
    const challenge = getChallengeForWeek(currentWeekKey)

    if (challenge.type === 'plan_count' && selectedMountain) {
      setShowExpeditionPlanner(true)
      return
    }

    let targetMountain: Mountain | null = null

    if (challenge.type === 'range_view_count' && challenge.range) {
      targetMountain = MOUNTAINS.find(mountain => mountain.range === challenge.range && !completedIds.has(mountain.id)) ?? null
    } else if (challenge.type === 'continent_view_count' && challenge.continent) {
      targetMountain = MOUNTAINS.find(mountain => mountain.continent === challenge.continent && !completedIds.has(mountain.id)) ?? null
    } else {
      targetMountain =
        MOUNTAINS.find(mountain => recentViews[0]?.mountainId === mountain.id) ??
        MOUNTAINS.find(mountain => favoriteIds.has(mountain.id) && !completedIds.has(mountain.id)) ??
        MOUNTAINS.find(mountain => !completedIds.has(mountain.id)) ??
        null
    }

    if (targetMountain) {
      openMountain(targetMountain)
    }
  }, [completedIds, currentWeekKey, favoriteIds, openMountain, recentViews, selectedMountain])

  const handleJournalSave = useCallback((draft: JournalEntryDraft) => {
    if (!selectedMountain) return

    const timestamp = new Date().toISOString()
    const nextEntries = saveMountainJournalEntry({
      id: `${selectedMountain.id}-${timestamp}`,
      mountainId: selectedMountain.id,
      climbedOn: draft.climbedOn,
      routeName: draft.routeName,
      notes: draft.notes,
      photoUrl: draft.photoUrl,
      difficultyRating: draft.difficultyRating,
      createdAt: timestamp,
      updatedAt: timestamp,
    })

    setJournalEntries(nextEntries)
    setActivityLog(pushActivityEvent('journal_saved', selectedMountain.id, timestamp))

    const recommendation = getRecommendedMountains({
      selectedMountain,
      mountains: MOUNTAINS,
      completedIds,
      favoriteIds,
      collections: COLLECTIONS,
      recentMountainIds: recentViews.map(view => view.mountainId),
      limit: 1,
    })[0]
    if (recommendation) {
      setNextActionPrompt({
        id: `journal-${selectedMountain.id}-${timestamp}`,
        eyebrow: 'Journal Saved',
        title: `Keep going with ${recommendation.mountain.name}`,
        description: `${recommendation.reason} makes it a strong follow-up after ${selectedMountain.name}.`,
        actionLabel: 'Open next mountain',
        actionType: 'open_mountain',
        mountainId: recommendation.mountain.id,
      })
    }
  }, [completedIds, favoriteIds, recentViews, selectedMountain])

  const handleDraftSaved = useCallback((plan: ExpeditionPlan) => {
    const timestamp = new Date().toISOString()
    setActivityLog(pushActivityEvent('expedition_saved', plan.mountainId, timestamp))
    setExpeditionDrafts(loadExpeditionDrafts())
    setNextActionPrompt({
      id: `draft-${plan.mountainId}-${timestamp}`,
      eyebrow: 'Planner Saved',
      title: `Your ${plan.mountainName} draft is ready`,
      description: plan.route?.name
        ? `${plan.route.name} is saved. You can jump back in whenever you want to refine the push.`
        : 'Your expedition draft is saved. Keep layering in route, gear, and safety details.',
      actionLabel: 'Resume draft',
      actionType: 'resume_draft',
      mountainId: plan.mountainId,
    })
  }, [])

  const handlePromptAction = useCallback(() => {
    if (!nextActionPrompt?.mountainId) {
      setNextActionPrompt(null)
      return
    }

    if (nextActionPrompt.actionType === 'resume_draft') {
      resumeExpeditionDraft(nextActionPrompt.mountainId)
      return
    }

    if (nextActionPrompt.actionType === 'open_mountain') {
      const mountain = MOUNTAINS.find(item => item.id === nextActionPrompt.mountainId)
      if (mountain) openMountain(mountain)
    }

    setNextActionPrompt(null)
  }, [nextActionPrompt, openMountain, resumeExpeditionDraft])

  const completionCount = completedIds.size
  const totalCount = MOUNTAINS.length
  const selectedGroupFocus = useMemo(() => {
    if (!selectedMountainGroup || selectedMountainGroup.length === 0) return null

    const lat = selectedMountainGroup.reduce((sum, item) => sum + item.lat, 0) / selectedMountainGroup.length
    const lng = selectedMountainGroup.reduce((sum, item) => sum + item.lng, 0) / selectedMountainGroup.length
    return { lat, lng }
  }, [selectedMountainGroup])

  const groupedMountains = useMemo(() => {
    const groups: Record<string, Mountain[]> = {}
    MOUNTAINS.forEach(m => {
      if (!groups[m.continent]) groups[m.continent] = []
      groups[m.continent].push(m)
    })
    
    const order = ['Asia', 'North America', 'South America', 'Europe', 'Africa', 'Oceania', 'Antarctica']
    return order
      .filter(c => groups[c])
      .map(continent => ({ name: continent, peaks: groups[continent] }))
  }, [])

  const lastViewedMountain = useMemo(() => {
    const lastViewedId = profileMetadata.lastViewedMountainId ?? recentViews[0]?.mountainId ?? null
    return lastViewedId ? MOUNTAINS.find(mountain => mountain.id === lastViewedId) ?? null : null
  }, [profileMetadata.lastViewedMountainId, recentViews])

  const latestDraft = expeditionDrafts[0] ?? null
  const recentViewedMountains = useMemo(() => {
    return recentViews
      .map(view => MOUNTAINS.find(mountain => mountain.id === view.mountainId) ?? null)
      .filter((mountain): mountain is Mountain => mountain !== null)
  }, [recentViews])
  const favoriteMountains = useMemo(() => {
    return MOUNTAINS
      .filter(mountain => favoriteIds.has(mountain.id))
      .sort((a, b) => b.elevation - a.elevation)
  }, [favoriteIds])
  const profileStats = useMemo(() => {
    return buildProfileStats(MOUNTAINS, completedIds, favoriteIds)
  }, [completedIds, favoriteIds])
  const closestCollections = useMemo(() => {
    return getClosestCollections(COLLECTIONS, completedIds, 3)
  }, [completedIds])

  const nextStepSuggestions = useMemo(() => {
    const seen = new Set<string>()

    return closestCollections.flatMap(progress => {
      const nextMountainId = progress.collection.mountainIds.find(id => !completedIds.has(id))
      if (!nextMountainId || seen.has(nextMountainId)) return []

      const mountain = MOUNTAINS.find(item => item.id === nextMountainId)
      if (!mountain) return []

      seen.add(mountain.id)

      return [{
        mountain,
        collectionName: progress.collection.name,
        remainingCount: progress.remainingCount,
      }]
    })
  }, [closestCollections, completedIds])
  const searchFavoriteMountains = useMemo(
    () => favoriteMountains.filter(mountain =>
      isMountainInElevationRange(mountain, elevationRange) &&
      (!activeCollectionId || collectionIdToMountainIds[activeCollectionId]?.has(mountain.id))
    ),
    [activeCollectionId, collectionIdToMountainIds, elevationRange, favoriteMountains]
  )
  const searchRecentViewedMountains = useMemo(
    () => recentViewedMountains.filter(mountain =>
      isMountainInElevationRange(mountain, elevationRange) &&
      (!activeCollectionId || collectionIdToMountainIds[activeCollectionId]?.has(mountain.id))
    ),
    [activeCollectionId, collectionIdToMountainIds, elevationRange, recentViewedMountains]
  )
  const searchNextStepSuggestions = useMemo(
    () => nextStepSuggestions.filter(({ mountain }) =>
      isMountainInElevationRange(mountain, elevationRange) &&
      (!activeCollectionId || collectionIdToMountainIds[activeCollectionId]?.has(mountain.id))
    ),
    [activeCollectionId, collectionIdToMountainIds, elevationRange, nextStepSuggestions]
  )
  const searchFilterOptions = useMemo(() => ([
    { id: 'all' as const, label: 'All', count: MOUNTAINS.filter(mountain => isMountainInElevationRange(mountain, elevationRange) && (!activeCollectionId || collectionIdToMountainIds[activeCollectionId]?.has(mountain.id))).length },
    { id: 'next' as const, label: 'Next', count: searchNextStepSuggestions.length },
    { id: 'saved' as const, label: 'Saved', count: searchFavoriteMountains.length },
    { id: 'recent' as const, label: 'Recent', count: searchRecentViewedMountains.length },
  ]), [activeCollectionId, collectionIdToMountainIds, elevationRange, searchFavoriteMountains.length, searchNextStepSuggestions.length, searchRecentViewedMountains.length])
  const activeSearchSourceLabel = useMemo(
    () => searchFilterOptions.find(option => option.id === searchSourceFilter)?.label ?? 'All',
    [searchFilterOptions, searchSourceFilter]
  )
  const activeElevationOption = useMemo(
    () => elevationRanges.find(range => range.min === elevationRange.min && range.max === elevationRange.max) ?? elevationRanges[0],
    [elevationRange, elevationRanges]
  )
  const activeSearchFilterTokens = useMemo(() => {
    const tokens: Array<{ key: string; label: string; tone: string }> = []

    if (searchSourceFilter !== 'all') {
      tokens.push({ key: 'source', label: activeSearchSourceLabel, tone: 'text-blue-300 border-blue-400/20 bg-blue-500/10' })
    }

    if (activeElevationOption.min !== 0 || activeElevationOption.max !== null) {
      const style = getElevationTierStyle(activeElevationOption.previewElevation)
      tokens.push({ key: 'elevation', label: activeElevationOption.shortLabel, tone: `${style.text} ${style.border} ${style.bgActive}` })
    }

    if (activeCollection) {
      const accent = getCollectionAccent(activeCollection.id)
      tokens.push({ key: 'set', label: activeCollection.name, tone: `${accent.text} ${accent.border} ${accent.activeBg}` })
    }

    return tokens
  }, [activeCollection, activeElevationOption, activeSearchSourceLabel, searchSourceFilter])
  const searchPanelMountains = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    const baseMountains = (() => {
      switch (searchSourceFilter) {
        case 'next':
          return searchNextStepSuggestions.map(({ mountain }) => mountain)
        case 'saved':
          return searchFavoriteMountains
        case 'recent':
          return searchRecentViewedMountains
        default:
          return MOUNTAINS
            .filter(mountain =>
              isMountainInElevationRange(mountain, elevationRange) &&
              (!activeCollectionId || collectionIdToMountainIds[activeCollectionId]?.has(mountain.id))
            )
            .sort((a, b) => {
              const favoriteDelta = Number(favoriteIds.has(b.id)) - Number(favoriteIds.has(a.id))
              if (favoriteDelta !== 0) return favoriteDelta
              return b.elevation - a.elevation
            })
      }
    })()

    return baseMountains
      .filter(mountain => normalizedQuery.length === 0 || mountain.name.toLowerCase().includes(normalizedQuery))
      .slice(0, 10)
  }, [
    activeCollectionId,
    collectionIdToMountainIds,
    elevationRange,
    favoriteIds,
    searchFavoriteMountains,
    searchNextStepSuggestions,
    searchQuery,
    searchRecentViewedMountains,
    searchSourceFilter,
  ])
  const searchEmptyStateCopy = useMemo(
    () => getSearchEmptyStateCopy({
      searchQuery,
      sourceLabel: activeSearchSourceLabel,
      elevationLabel: activeElevationOption.shortLabel,
      activeCollectionName: activeCollection?.name ?? null,
    }),
    [activeCollection, activeElevationOption.shortLabel, activeSearchSourceLabel, searchQuery]
  )
  const selectedMountainCollections = useMemo(() => {
    if (!selectedMountain) return []
    return getCollectionsForMountain(COLLECTIONS, selectedMountain.id).map(collection => getCollectionProgress(collection, completedIds))
  }, [completedIds, selectedMountain])
  const selectedMountainCollectionIds = useMemo(
    () => selectedMountainCollections.map(progress => progress.collection.id),
    [selectedMountainCollections]
  )
  const highlightedCollectionMountainIds = useMemo(() => {
    if (!selectedMountain) return []
    const ids = new Set<string>()
    selectedMountainCollections.forEach(progress => {
      progress.collection.mountainIds.forEach(id => {
        if (id !== selectedMountain.id) ids.add(id)
      })
    })
    return [...ids]
  }, [selectedMountain, selectedMountainCollections])
  const activeWeeklyChallenge = useMemo(() => {
    return getChallengeForWeek(currentWeekKey)
  }, [currentWeekKey])
  const weeklyChallengeProgress = useMemo(() => {
    return getWeeklyChallengeProgress(activeWeeklyChallenge, currentWeekKey, activityLog, mountainMeta)
  }, [activeWeeklyChallenge, activityLog, currentWeekKey, mountainMeta])
  const weeklyChallengeTargetMountain = useMemo(() => {
    if (activeWeeklyChallenge.type === 'range_view_count' && activeWeeklyChallenge.range) {
      return MOUNTAINS.find(mountain =>
        mountain.range === activeWeeklyChallenge.range &&
        !completedIds.has(mountain.id)
      ) ?? null
    }

    if (activeWeeklyChallenge.type === 'continent_view_count' && activeWeeklyChallenge.continent) {
      return MOUNTAINS.find(mountain =>
        mountain.continent === activeWeeklyChallenge.continent &&
        !completedIds.has(mountain.id)
      ) ?? null
    }

    if (activeWeeklyChallenge.type === 'complete_count') {
      return nextStepSuggestions[0]?.mountain ?? null
    }

    return recentViewedMountains[0] ?? favoriteMountains[0] ?? nextStepSuggestions[0]?.mountain ?? null
  }, [activeWeeklyChallenge, completedIds, favoriteMountains, nextStepSuggestions, recentViewedMountains])
  const selectedMountainRecommendations = useMemo(() => {
    if (!selectedMountain) return []
    return getRecommendedMountains({
      selectedMountain,
      mountains: MOUNTAINS,
      completedIds,
      favoriteIds,
      collections: COLLECTIONS,
      recentMountainIds: recentViews.map(view => view.mountainId),
      limit: 3,
    })
  }, [completedIds, favoriteIds, recentViews, selectedMountain])
  const mountainLeaderboardEntries = useMemo(() => {
    if (!selectedMountain) return []
    return getMountainLeaderboard(selectedMountain.id, mountainRankCategory)
  }, [mountainRankCategory, selectedMountain])
  const compactMountainLeaderboard = useMemo(() => {
    return buildCompactMountainLeaderboard({
      selectedMountain,
      entries: mountainLeaderboardEntries,
      completedIds,
      journalEntries,
      category: mountainRankCategory,
    })
  }, [completedIds, journalEntries, mountainLeaderboardEntries, mountainRankCategory, selectedMountain])
  const featuredUserTitle = useMemo(() => getFeaturedUserTitle(), [])
  const selectedMountainPlaceholderBadges = useMemo(() => {
    if (!selectedMountain) return []

    const badges: Array<{ key: string; label: string; icon: typeof Layers3; tone: string }> = []

    const closestSet = selectedMountainCollections.find(progress => progress.remainingCount <= 2)
    if (closestSet) {
      badges.push({
        key: 'set-push',
        label: `${closestSet.remainingCount} Left`,
        icon: Trophy,
        tone: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200',
      })
    }

    if (compactMountainLeaderboard.user.isRanked && compactMountainLeaderboard.user.rank && compactMountainLeaderboard.user.rank <= 3) {
      badges.push({
        key: 'leaderboard-podium',
        label: `Top ${compactMountainLeaderboard.user.rank}`,
        icon: Crown,
        tone: 'border-amber-400/20 bg-amber-500/10 text-amber-200',
      })
    } else if (compactMountainLeaderboard.user.isRanked && compactMountainLeaderboard.user.rank) {
      badges.push({
        key: 'leaderboard-ranked',
        label: `Ranked #${compactMountainLeaderboard.user.rank}`,
        icon: Crown,
        tone: 'border-sky-400/20 bg-sky-500/10 text-sky-200',
      })
    }

    return badges.slice(0, 2)
  }, [compactMountainLeaderboard.user.isRanked, compactMountainLeaderboard.user.rank, selectedMountain, selectedMountainCollections])
  const allJournalEntries = loadAllMountainJournalEntries().map(entry => ({
    ...entry,
    mountain: MOUNTAINS.find(mountain => mountain.id === entry.mountainId) ?? null,
  }))
  const summitCountByMountainId = useMemo(() => {
    const counts = new Map<string, number>()
    allJournalEntries.forEach(entry => {
      counts.set(entry.mountainId, (counts.get(entry.mountainId) ?? 0) + 1)
    })
    completedIds.forEach(id => {
      counts.set(id, Math.max(1, counts.get(id) ?? 0))
    })
    return counts
  }, [allJournalEntries, completedIds])
  const collectionBadgeCards = useMemo(() => buildCollectionBadgeCards(COLLECTIONS, completedIds), [completedIds])
  const leaderboardAchievementBadges = useMemo(() => buildLeaderboardAchievementBadges({
    globalLeaderboards: GLOBAL_LEADERBOARDS,
    mountains: MOUNTAINS,
    collections: COLLECTIONS,
    completedIds,
    allJournalEntries,
    profileStats,
    getMountainLeaderboard,
  }), [allJournalEntries, completedIds, profileStats])
  const selectedTrackerBadgeDetail = useMemo(() => {
    return buildTrackerBadgeDetail({
      selection: selectedTrackerBadge,
      mountains: MOUNTAINS,
      collectionMap,
      collectionBadgeCards,
      leaderboardAchievementBadges,
      completedIds,
      summitCountByMountainId,
    })
  }, [collectionBadgeCards, collectionMap, completedIds, leaderboardAchievementBadges, selectedTrackerBadge, summitCountByMountainId])

  useEffect(() => {
    setProfileMetadata(touchProfileActivity())
    setExpeditionDrafts(loadExpeditionDrafts())
  }, [])

  useEffect(() => {
    saveGraphicsPreferences({
      polygonDetail,
      elevationRange,
      cloudOpacity,
      cloudDensity,
      cloudSpeed,
      brightness,
      geometryBlendAmount,
      isSimplified,
      isBlended,
      isSmoothShaded,
    })
  }, [
    brightness,
    cloudDensity,
    cloudOpacity,
    cloudSpeed,
    elevationRange,
    geometryBlendAmount,
    isBlended,
    isSimplified,
    isSmoothShaded,
    polygonDetail,
  ])

  useEffect(() => {
    if (!showTracker) {
      setSelectedTrackerBadge(null)
    }
  }, [showTracker])

  useEffect(() => {
    setWeeklyChallengeState(prev => {
      const now = new Date().toISOString()
      const isSameChallenge = prev.challengeId === activeWeeklyChallenge.id && prev.weekKey === currentWeekKey
      const nextCompletedAt = weeklyChallengeProgress >= activeWeeklyChallenge.target
        ? prev.completedAt ?? now
        : null
      const nextState: WeeklyChallengeState = {
        challengeId: activeWeeklyChallenge.id,
        weekKey: currentWeekKey,
        startedAt: isSameChallenge ? (prev.startedAt ?? now) : now,
        updatedAt: prev.progress === weeklyChallengeProgress && prev.target === activeWeeklyChallenge.target && isSameChallenge
          ? prev.updatedAt
          : now,
        progress: weeklyChallengeProgress,
        target: activeWeeklyChallenge.target,
        completedAt: nextCompletedAt,
      }

      if (
        prev.challengeId === nextState.challengeId &&
        prev.weekKey === nextState.weekKey &&
        prev.startedAt === nextState.startedAt &&
        prev.updatedAt === nextState.updatedAt &&
        prev.progress === nextState.progress &&
        prev.target === nextState.target &&
        prev.completedAt === nextState.completedAt
      ) {
        return prev
      }

      saveWeeklyChallengeState(nextState)
      return nextState
    })
  }, [activeWeeklyChallenge, currentWeekKey, weeklyChallengeProgress])

  useEffect(() => {
    const isComplete = Boolean(weeklyChallengeState.completedAt)

    if (isComplete && !challengeCompletionRef.current && activeWeeklyChallenge.type !== 'complete_count') {
      const reward = getWeeklyChallengeCompletionReward(activeWeeklyChallenge)
      setNextActionPrompt({
        id: `challenge-${weeklyChallengeState.challengeId}-${weeklyChallengeState.completedAt}`,
        eyebrow: 'Reward Unlocked',
        title: reward.title,
        description: reward.description,
        actionLabel: 'Open next step',
        actionType: 'open_mountain',
        mountainId: weeklyChallengeTargetMountain?.id,
      })
      setActiveRewards([reward])
    }

    challengeCompletionRef.current = isComplete
  }, [activeWeeklyChallenge, weeklyChallengeState.challengeId, weeklyChallengeState.completedAt, weeklyChallengeTargetMountain])

  useEffect(() => {
    if (!selectedMountain) return

    const viewedAt = new Date().toISOString()
    setRecentViews(pushRecentView(selectedMountain.id, viewedAt))
    setProfileMetadata(rememberLastViewedMountain(selectedMountain.id, viewedAt))
    setActivityLog(pushActivityEvent('mountain_viewed', selectedMountain.id, viewedAt))
    setJournalEntries(loadMountainJournalEntries(selectedMountain.id))
  }, [selectedMountain])

  useEffect(() => {
    if (!selectedMountain) {
      setJournalEntries([])
    }
  }, [selectedMountain])

  useEffect(() => {
    if (!showExpeditionPlanner) {
      setExpeditionDrafts(loadExpeditionDrafts())
    }
  }, [showExpeditionPlanner])

  useEffect(() => {
    if (!completionCelebration) return

    const timeoutId = window.setTimeout(() => {
      setCompletionCelebration(null)
    }, 4200)

    return () => window.clearTimeout(timeoutId)
  }, [completionCelebration])

  useEffect(() => {
    if (selectedMountain || showProfilePanel || showJournalHistory || showGlobalLeaderboard || showTracker || showExpeditionPlanner) {
      setMobilePanel(null)
    }
  }, [selectedMountain, showProfilePanel, showJournalHistory, showGlobalLeaderboard, showTracker, showExpeditionPlanner])

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Node)) return

      if (searchControlsRef.current && !searchControlsRef.current.contains(target)) {
        setShowSearch(false)
        setShowCollapsedCollectionMenu(false)
      }

      if (settingsControlsRef.current && !settingsControlsRef.current.contains(target)) {
        setShowGraphicsPanel(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setShowSearch(false)
      setShowCollapsedCollectionMenu(false)
      setShowGraphicsPanel(false)
    }

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <div className="w-full h-full relative bg-slate-950 text-slate-100 overflow-hidden font-sans">
      
      {/* 3D Canvas Context */}
      <Canvas camera={{ position: [0, 0, typeof window !== 'undefined' && window.innerWidth < 768 ? 30 : 15], fov: 45 }}>
        <color attach="background" args={['#020617']} />
        
        <ambientLight intensity={0.34 * brightness} />
        <hemisphereLight args={['#bfe3ff', '#10203a', 0.52 * brightness]} />
        <directionalLight position={[10, 10, 5]} intensity={1.75 * brightness} color="#fff1e8" />
        <directionalLight position={[-10, 5, -5]} intensity={0.72 * brightness} color="#e0f2fe" />
        
        <Globe 
          polygonDetail={polygonDetail} 
          selectedMountain={selectedMountain}
          selectedMountainGroup={selectedMountainGroup}
          mountains={visibleMountains}
          collectionMembershipById={collectionMembershipById}
          highlightedCollectionMountainIds={highlightedCollectionMountainIds}
          activeCollectionId={activeCollectionId}
          selectedCollectionIds={selectedMountainCollectionIds}
          completedIds={completedIds}
          cloudOpacity={cloudOpacity}
          cloudDensity={cloudDensity}
          cloudSpeed={cloudSpeed}
          brightness={brightness}
          geometryBlendAmount={geometryBlendAmount}
          onMountainSelect={handleMarkerSelect}
          onMountainGroupCollapse={closeSelectedMountainGroup}
          isSimplified={isSimplified}
          isBlended={isBlended}
          isSmoothShaded={isSmoothShaded}
        />
        
        <CameraRig selectedMountain={selectedMountain} focusTarget={selectedMountain ? null : selectedGroupFocus} cameraResetKey={cameraResetKey} />
        <Environment preset="night" />
      </Canvas>

      <div className="hidden sm:flex absolute top-6 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
        <div ref={searchControlsRef} className="relative w-[26rem] max-w-[calc(100vw-24rem)]">
          <button
            onClick={() => setShowSearch(open => !open)}
            className={`glass-heavy glass-highlight flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold text-sm w-full transition-colors ${
              showSearch
                ? 'text-blue-300 border border-blue-500/40'
                : 'text-slate-200'
            }`}
          >
            <Search size={16} />
            <span className="flex-1 text-left">Search Peaks</span>
            <span className="text-[10px] font-mono text-slate-500">
              {activeSearchSourceLabel} / {activeElevationOption.shortLabel}
            </span>
          </button>

          {!showSearch && (
            <>
              <div className="mt-2 flex flex-wrap justify-center items-center gap-1.5 px-2">
                {elevationRanges.map(range => (
                  (() => {
                    const style = getElevationTierStyle(range.previewElevation)
                    const isActive = elevationRange.min === range.min && elevationRange.max === range.max
                    return (
                      <button
                        key={`desktop-collapsed-elevation-filter-${range.label}`}
                        type="button"
                        onClick={() => setElevationRange({ min: range.min, max: range.max })}
                        className={`rounded-full px-2 py-1 text-[10px] font-bold transition-colors ${
                          isActive
                            ? `${style.bgActive} ${style.text} outline outline-1 ${style.border}`
                            : `bg-slate-950/60 ${style.text} hover:bg-slate-800/70`
                        }`}
                      >
                        <span className="flex items-center gap-1">
                          <MountainIcon size={9} className={style.text} />
                          <span>{range.shortLabel}</span>
                        </span>
                      </button>
                    )
                  })()
                ))}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowCollapsedCollectionMenu(open => !open)}
                    className={`rounded-full px-2 py-1 text-[10px] font-bold transition-colors border ${
                      activeCollection
                        ? `${getCollectionAccent(activeCollection.id).activeBg} ${getCollectionAccent(activeCollection.id).text} ${getCollectionAccent(activeCollection.id).border}`
                        : 'bg-slate-950/60 text-slate-300 border-white/8 hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <Layers3 size={9} />
                      <span>{activeCollection ? activeCollection.name : 'Sets'}</span>
                      <ChevronDown size={9} className={`transition-transform ${showCollapsedCollectionMenu ? 'rotate-180' : ''}`} />
                    </span>
                  </button>

                  {showCollapsedCollectionMenu && (
                    <div className="absolute left-1/2 top-full mt-2 w-56 -translate-x-1/2 rounded-2xl border border-white/8 bg-slate-950/95 shadow-2xl backdrop-blur-xl overflow-hidden">
                      <div className="p-2 flex flex-col gap-1">
                        {activeCollection && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveCollectionId(null)
                              setShowCollapsedCollectionMenu(false)
                            }}
                            className="w-full rounded-xl px-3 py-2 text-left text-[11px] font-semibold text-slate-200 bg-slate-900/70 hover:bg-slate-800/80 transition-colors"
                          >
                            Clear set filter
                          </button>
                        )}
                        {COLLECTIONS.map(collection => {
                          const accent = getCollectionAccent(collection.id)
                          const isActive = activeCollectionId === collection.id
                          return (
                            <button
                              key={`collapsed-collection-filter-${collection.id}`}
                              type="button"
                              onClick={() => toggleCollectionFilter(collection.id)}
                              className={`w-full rounded-xl px-3 py-2 text-left text-[11px] font-semibold transition-colors border ${
                                isActive
                                  ? `${accent.activeBg} ${accent.text} ${accent.border}`
                                  : `${accent.bg} ${accent.text} border-white/8 hover:bg-slate-800/80`
                              }`}
                            >
                              {collection.name}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {activeCollection && (
                <div className={`mt-2 mx-auto max-w-max rounded-full border px-3 py-1.5 text-[10px] font-semibold ${getCollectionAccent(activeCollection.id).activeBg} ${getCollectionAccent(activeCollection.id).text} ${getCollectionAccent(activeCollection.id).border}`}>
                  Viewing set: {activeCollection.name}
                </div>
              )}
            </>
          )}

          {showSearch && (
            <div className="absolute top-full mt-2 w-full glass-heavy rounded-2xl overflow-hidden">
              <div className="p-3 flex flex-col gap-3">
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search mountains..."
                  className="w-full glass-input text-white text-sm p-3 rounded-2xl outline-none placeholder:text-slate-500"
                />

                <div className="flex flex-wrap gap-1.5">
                  {elevationRanges.map(range => (
                    (() => {
                      const style = getElevationTierStyle(range.previewElevation)
                      const isActive = elevationRange.min === range.min && elevationRange.max === range.max
                      return (
                        <button
                          key={`desktop-elevation-filter-${range.label}`}
                          type="button"
                          onClick={() => setElevationRange({ min: range.min, max: range.max })}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors ${
                            isActive
                              ? `${style.bgActive} ${style.text} outline outline-1 ${style.border}`
                              : `bg-slate-900/50 ${style.text} hover:bg-slate-800/70`
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <MountainIcon size={10} className={style.text} />
                            <span>{range.shortLabel}</span>
                          </span>
                        </button>
                      )
                    })()
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {searchFilterOptions.map(option => (
                    <button
                      key={`desktop-search-filter-${option.id}`}
                      type="button"
                      onClick={() => setSearchSourceFilter(option.id)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors ${
                        searchSourceFilter === option.id
                          ? 'bg-blue-600/20 text-blue-300 outline outline-1 outline-blue-500/40'
                          : 'bg-slate-900/50 text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                      }`}
                    >
                      {option.label} {option.count}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {COLLECTIONS.map(collection => {
                    const accent = getCollectionAccent(collection.id)
                    const isActive = activeCollectionId === collection.id
                    return (
                      <button
                        key={`desktop-collection-filter-${collection.id}`}
                        type="button"
                        onClick={() => toggleCollectionFilter(collection.id)}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors border ${
                          isActive
                            ? `${accent.activeBg} ${accent.text} ${accent.border}`
                            : `${accent.bg} ${accent.text} border-white/8 hover:bg-slate-800/70`
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <Layers3 size={10} />
                          <span>{collection.name}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>

                {(activeSearchFilterTokens.length > 0 || searchQuery.trim().length > 0) && (
                  <div className="rounded-2xl border border-white/6 bg-slate-950/45 px-3 py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Active Filters</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {searchQuery.trim().length > 0 && (
                          <span className="rounded-full border border-white/8 bg-slate-900/70 px-2.5 py-1 text-[10px] font-semibold text-slate-200">
                            Query: {searchQuery.trim()}
                          </span>
                        )}
                        {activeSearchFilterTokens.map(token => (
                          <span key={token.key} className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${token.tone}`}>
                            {token.label}
                          </span>
                        ))}
                      </div>
                    </div>
                    {activeSearchFilterTokens.length > 0 && (
                      <button
                        type="button"
                        onClick={resetSearchFilters}
                        className="shrink-0 rounded-full border border-white/8 bg-slate-900/70 px-2.5 py-1 text-[10px] font-bold text-slate-300 transition-colors hover:bg-slate-800/80"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="max-h-[22rem] overflow-y-auto border-t border-slate-800">
                {searchPanelMountains.length > 0 ? (
                  searchPanelMountains.map(mountain => (
                    <button
                      key={`desktop-search-${searchSourceFilter}-${mountain.id}`}
                      onClick={() => openMountainFromSearch(mountain)}
                      className="w-full text-left px-4 py-3 hover:bg-slate-800/60 transition-colors flex items-center gap-3 border-b border-slate-800/50 last:border-0"
                    >
                      <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${getElevationTierStyle(mountain.elevation).dot}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="text-sm font-bold text-white truncate">{mountain.name}</p>
                          {favoriteIds.has(mountain.id) && <Star size={10} className="text-amber-400 fill-current flex-shrink-0" />}
                        </div>
                        <p className="text-[11px] text-slate-500 font-mono truncate">{mountain.elevation.toLocaleString()} ft / {mountain.range}</p>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-7 text-center">
                    <p className="text-sm font-bold text-slate-200">{searchEmptyStateCopy.title}</p>
                    <p className="mt-2 text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">{searchEmptyStateCopy.detail}</p>
                    {(activeSearchFilterTokens.length > 0 || searchQuery.trim().length > 0) && (
                      <div className="mt-3 flex items-center justify-center gap-2">
                        {searchQuery.trim().length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="rounded-full border border-white/8 bg-slate-900/70 px-3 py-1.5 text-[10px] font-bold text-slate-200 transition-colors hover:bg-slate-800/80"
                          >
                            Clear query
                          </button>
                        )}
                        {activeSearchFilterTokens.length > 0 && (
                          <button
                            type="button"
                            onClick={resetSearchFilters}
                            className="rounded-full border border-white/8 bg-slate-900/70 px-3 py-1.5 text-[10px] font-bold text-slate-200 transition-colors hover:bg-slate-800/80"
                          >
                            Reset filters
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2D UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-4 sm:p-6 flex justify-between items-start pointer-events-none z-10">
        
        <div className="flex flex-col gap-3 sm:gap-4 max-w-[calc(100vw-7rem)] sm:max-w-none">
          {/* Header */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-md">SUMMIT</h1>
            <p className="text-[10px] sm:text-sm text-slate-400 font-medium tracking-wide">Mountaineering Explorer</p>
            <div className="mt-2 flex items-center gap-2 sm:gap-3">
              <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${(completionCount / totalCount) * 100}%` }}
                />
              </div>
              <span className="text-xs text-slate-500 font-mono">{completionCount}/{totalCount}</span>
            </div>
            {featuredUserTitle && (
              <div className="mt-3 inline-flex max-w-[18rem] items-start gap-2 rounded-2xl border border-amber-400/25 bg-gradient-to-r from-amber-500/14 via-yellow-500/10 to-sky-500/12 px-3 py-2 shadow-[0_0_26px_rgba(251,191,36,0.22)]">
                <Crown size={14} className="mt-0.5 shrink-0 text-amber-300" />
                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-amber-300">Active Title</p>
                  <p className="mt-1 text-xs font-black text-white break-words">{featuredUserTitle.title}</p>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Action Panel */}
        <div className="sm:hidden flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => {
              setMobilePanel(null)
              setShowProfilePanel(true)
            }}
            className="glass-btn flex items-center gap-2 px-3 py-2 rounded-2xl text-[11px] font-semibold text-sky-300"
          >
            <User size={14} />
            Profile
          </button>
          <button
            onClick={() => setMobilePanel(current => current === 'view' ? null : 'view')}
            className="glass-btn p-2.5 rounded-2xl text-cyan-300"
            aria-label="Open settings"
          >
            <SlidersHorizontal size={16} />
          </button>
          <button
            onClick={() => {
              setMobilePanel(null)
              setShowGlobalLeaderboard(true)
            }}
            className="glass-btn p-2.5 rounded-2xl text-amber-400"
            aria-label="Open global rankings"
          >
            <Crown size={16} />
          </button>
          <button
            onClick={() => {
              setMobilePanel(null)
              setShowTracker(true)
            }}
            className="glass-btn p-2.5 rounded-2xl text-blue-300"
            aria-label="Open badges"
          >
            <Trophy size={16} />
          </button>
        </div>

        <div className="hidden sm:flex flex-col gap-2 sm:gap-4 items-end pointer-events-auto">
          <div ref={settingsControlsRef} className="relative flex flex-col items-end gap-2">
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <button
                onClick={() => setShowProfilePanel(true)}
                className="glass-btn flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sky-300 font-semibold text-sm"
              >
                <User size={16} />
                Profile
              </button>

              <button
                onClick={() => setShowGraphicsPanel(open => !open)}
                className={`glass-btn flex items-center gap-2 px-4 py-2.5 rounded-2xl font-semibold text-sm ${
                  showGraphicsPanel
                    ? 'text-cyan-300 !border-cyan-500/50'
                    : 'text-slate-300'
                }`}
              >
                <SlidersHorizontal size={16} className={showGraphicsPanel ? 'text-cyan-300' : 'text-slate-400'} />
                Settings
                <ChevronRight size={14} className={`transition-transform ${showGraphicsPanel ? 'rotate-90' : ''}`} />
              </button>

              {/* Global Leaderboard Toggle */}
              <button
                onClick={() => setShowGlobalLeaderboard(true)}
                className="glass-btn flex items-center gap-2 px-4 py-2.5 rounded-2xl text-amber-400 font-semibold text-sm"
              >
                <Crown size={18} className="drop-shadow-sm" />
                Global Rankings
              </button>

              {/* Badge Tracker Toggle */}
              <button
                onClick={() => setShowTracker(!showTracker)}
                className={`glass-btn flex items-center gap-2 px-4 py-2.5 rounded-2xl font-semibold text-sm ${
                  showTracker 
                    ? 'text-blue-300 !border-blue-500/50' 
                    : 'text-slate-300'
                }`}
              >
                <Trophy size={16} />
                Badges
                <ChevronRight size={14} className={`transition-transform ${showTracker ? 'rotate-90' : ''}`} />
              </button>
            </div>

            {showGraphicsPanel && (
              <div className="glass glass-highlight rounded-2xl w-80 max-w-[calc(100vw-3rem)] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-3 border-b border-white/6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-slate-200">
                        <SlidersHorizontal size={14} className="text-cyan-300" />
                        <p className="text-xs font-semibold uppercase tracking-wider">Settings</p>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 truncate">
                        Atmosphere {Math.round(cloudOpacity * 100)}% / Clouds {cloudSpeed.toFixed(1)}x / Light {Math.round(brightness * 100)}% / Geo {Math.round(geometryBlendAmount * 100)}%
                      </p>
                    </div>
                    <button
                      onClick={resetGraphicsSettings}
                      className="glass-btn rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-slate-300 hover:text-white"
                    >
                      Reset
                    </button>
                    <button
                      onClick={() => setShowGraphicsPanel(false)}
                      className="glass-btn p-2 rounded-full text-slate-400 hover:text-white"
                      aria-label="Close settings"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                <div className="px-4 pb-4 flex flex-col gap-4">
                  <div className="pt-4">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Atmosphere</p>
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                        <span>Opacity</span>
                        <span>{(cloudOpacity * 100).toFixed(0)}%</span>
                      </div>
                      <input
                        type="range" min="0" max="1" step="0.01" value={cloudOpacity}
                        onChange={(e) => setCloudOpacity(parseFloat(e.target.value))}
                        className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>

                    <div className="flex flex-col gap-2 mt-3">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                        <span>Density</span>
                        <span>{cloudDensity.toFixed(1)}</span>
                      </div>
                      <input
                        type="range" min="0.5" max="8" step="0.1" value={cloudDensity}
                        onChange={(e) => setCloudDensity(parseFloat(e.target.value))}
                        className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                      />
                    </div>

                    <div className="flex flex-col gap-2 mt-3">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                        <span>Brightness</span>
                        <span>{Math.round(brightness * 100)}%</span>
                      </div>
                      <input
                        type="range" min="0.55" max="2.6" step="0.01" value={brightness}
                        onChange={(e) => setBrightness(parseFloat(e.target.value))}
                        className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                    </div>

                    <div className="flex flex-col gap-2 mt-3">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                        <span>Cloud Speed</span>
                        <span>{cloudSpeed.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range" min="0" max="3" step="0.05" value={cloudSpeed}
                        onChange={(e) => setCloudSpeed(parseFloat(e.target.value))}
                        className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="pt-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Terrain Detail</p>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={decreaseDetail}
                          disabled={polygonDetail <= 40}
                          className="p-2 rounded-full glass-btn disabled:opacity-50 disabled:cursor-not-allowed text-white"
                        >
                          <Minus size={16} />
                        </button>
                        <div className="w-8 text-center font-mono text-lg font-bold">
                          {polygonDetail}
                        </div>
                        <button
                          onClick={increaseDetail}
                          disabled={polygonDetail >= 150}
                          className="p-2 rounded-full glass-btn disabled:opacity-50 disabled:cursor-not-allowed text-white"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setIsSimplified(!isSimplified)}
                        className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                          isSimplified
                            ? 'glass-btn !border-amber-500/50 text-amber-400'
                            : 'glass-btn text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        Map
                      </button>
                      <button
                        onClick={() => setIsBlended(!isBlended)}
                        className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                          isBlended
                            ? 'glass-btn !border-emerald-500/50 text-emerald-400'
                            : 'glass-btn text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        Color
                      </button>
                      <button
                        onClick={() => setIsSmoothShaded(!isSmoothShaded)}
                        className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                          isSmoothShaded
                            ? 'glass-btn !border-violet-500/50 text-violet-400'
                            : 'glass-btn text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        Shade
                      </button>
                    </div>

                    <div className="mt-3 rounded-xl border border-slate-800/80 bg-slate-900/40 px-3 py-2.5">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                        <span>Geometry Blend</span>
                        <span>{Math.round(geometryBlendAmount * 100)}%</span>
                      </div>
                      <input
                        type="range" min="0" max="1" step="0.01" value={geometryBlendAmount}
                        onChange={(e) => setGeometryBlendAmount(parseFloat(e.target.value))}
                        className="mt-2 w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {activeCollection && activeCollectionProgress && (
            <div className="glass glass-highlight p-4 rounded-2xl w-48">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className={`text-[10px] font-black uppercase tracking-[0.18em] ${getCollectionAccent(activeCollection.id).text}`}>Set Focus</p>
                  <p className="mt-1 text-sm font-bold text-white leading-tight">{activeCollection.name}</p>
                  <p className="mt-1 text-[10px] text-slate-500 line-clamp-3">{activeCollection.description}</p>
                </div>
                <div className={`rounded-full border px-2 py-1 text-[10px] font-black ${getCollectionAccent(activeCollection.id).activeBg} ${getCollectionAccent(activeCollection.id).text} ${getCollectionAccent(activeCollection.id).border}`}>
                  {activeCollectionProgress.completedCount}/{activeCollectionProgress.totalCount}
                </div>
              </div>

              <div className="mt-3 w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-sky-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${Math.max(8, activeCollectionProgress.completionRate * 100)}%` }}
                />
              </div>

              <div className="mt-3 flex flex-col gap-2">
                {activeCollectionNextMountain ? (
                  <button
                    onClick={() => openMountain(activeCollectionNextMountain)}
                    className="w-full rounded-xl border border-white/8 bg-slate-900/55 px-3 py-2 text-left transition-colors hover:bg-slate-800/70"
                  >
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Next In Set</p>
                    <p className="mt-1 text-xs font-bold text-white truncate">{activeCollectionNextMountain.name}</p>
                    <p className="mt-1 text-[10px] text-slate-500 truncate">{activeCollectionNextMountain.elevation.toLocaleString()} ft / {activeCollectionNextMountain.range}</p>
                  </button>
                ) : (
                  <div className="rounded-xl border border-emerald-400/15 bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-200">
                    Collection complete. Nice work.
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {activeCollectionMountains.slice(0, 4).map(mountain => (
                    <button
                      key={`active-collection-preview-${mountain.id}`}
                      onClick={() => openMountain(mountain)}
                      className={`rounded-full border px-2 py-1 text-[10px] font-semibold transition-colors ${
                        completedIds.has(mountain.id)
                          ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200'
                          : 'border-white/8 bg-slate-900/55 text-slate-300 hover:bg-slate-800/70'
                      }`}
                    >
                      {mountain.name}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => openCollectionDetail(activeCollection.id)}
                  className={`w-full rounded-xl border px-3 py-2 text-[11px] font-bold transition-colors ${getCollectionAccent(activeCollection.id).activeBg} ${getCollectionAccent(activeCollection.id).text} ${getCollectionAccent(activeCollection.id).border}`}
                >
                  Open Set Guide
                </button>
              </div>
            </div>
          )}

          <JourneyHubCard
            lastViewedMountain={lastViewedMountain}
            latestDraft={latestDraft}
            challenge={activeWeeklyChallenge}
            progress={weeklyChallengeState.progress}
            onOpenMountain={openMountain}
            onResumeDraft={resumeExpeditionDraft}
            onChallengeAction={handleWeeklyChallengeAction}
          />

          {nextStepSuggestions.length > 0 && (
            <div className="glass glass-highlight p-4 rounded-2xl w-48">
              <div className="flex items-center gap-2 text-sky-300">
                <MountainIcon size={14} />
                <p className="text-xs font-semibold uppercase tracking-wider">Next Steps</p>
              </div>

              <div className="mt-3 flex flex-col gap-2">
                {nextStepSuggestions.slice(0, 2).map(({ mountain, collectionName, remainingCount }) => (
                  <button
                    key={`next-step-${collectionName}-${mountain.id}`}
                    onClick={() => openMountain(mountain)}
                    className="w-full rounded-xl border border-slate-800/80 bg-slate-900/55 px-3 py-2 text-left transition-colors hover:bg-slate-800/70"
                  >
                    <div className="flex items-start gap-2">
                      <div className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${getElevationTierStyle(mountain.elevation).dot}`} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{mountain.name}</p>
                        <p className="mt-1 text-[10px] font-mono text-slate-500 truncate">{collectionName}</p>
                        <p className="mt-1 text-[10px] text-sky-300/80">{remainingCount} summits left in this set</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

      <div className="sm:hidden absolute inset-x-3 bottom-[5.5rem] z-30 pointer-events-none">
        {mobilePanel === 'journey' && (
          <div className="pointer-events-auto glass-heavy glass-highlight rounded-3xl p-4 max-h-[48vh] overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">Journey</p>
                <p className="text-sm text-slate-300 mt-1">Resume drafts and keep your momentum.</p>
              </div>
              <button
                onClick={() => setMobilePanel(null)}
                className="glass-btn p-2 rounded-full text-slate-400 hover:text-white"
                aria-label="Close journey panel"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-3 flex flex-col gap-3">
              {activeCollection && activeCollectionProgress && (
                <div className="rounded-2xl border border-white/8 bg-slate-900/35 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-[10px] font-black uppercase tracking-[0.18em] ${getCollectionAccent(activeCollection.id).text}`}>Set Focus</p>
                      <p className="mt-1 text-sm font-bold text-white">{activeCollection.name}</p>
                      <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">{activeCollection.description}</p>
                    </div>
                    <div className={`rounded-full border px-2 py-1 text-[10px] font-black ${getCollectionAccent(activeCollection.id).activeBg} ${getCollectionAccent(activeCollection.id).text} ${getCollectionAccent(activeCollection.id).border}`}>
                      {activeCollectionProgress.completedCount}/{activeCollectionProgress.totalCount}
                    </div>
                  </div>
                  <div className="mt-3 w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 via-sky-400 to-emerald-400 transition-all duration-500"
                      style={{ width: `${Math.max(8, activeCollectionProgress.completionRate * 100)}%` }}
                    />
                  </div>
                  {activeCollectionNextMountain && (
                    <button
                      onClick={() => openMountain(activeCollectionNextMountain)}
                      className="mt-3 w-full rounded-2xl border border-white/8 bg-slate-950/60 px-3 py-2.5 text-left transition-colors hover:bg-slate-800/70"
                    >
                      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Next In Set</p>
                      <p className="mt-1 text-sm font-bold text-white truncate">{activeCollectionNextMountain.name}</p>
                    </button>
                  )}
                  <button
                    onClick={() => openCollectionDetail(activeCollection.id)}
                    className={`mt-3 w-full rounded-2xl border px-3 py-2 text-[11px] font-bold transition-colors ${getCollectionAccent(activeCollection.id).activeBg} ${getCollectionAccent(activeCollection.id).text} ${getCollectionAccent(activeCollection.id).border}`}
                  >
                    Open Set Guide
                  </button>
                </div>
              )}

              <JourneyHubCard
                lastViewedMountain={lastViewedMountain}
                latestDraft={latestDraft}
                challenge={activeWeeklyChallenge}
                progress={weeklyChallengeState.progress}
                onOpenMountain={openMountain}
                onResumeDraft={resumeExpeditionDraft}
                onChallengeAction={handleWeeklyChallengeAction}
                className="w-full"
              />

              {nextStepSuggestions.length > 0 && (
                <div className="rounded-2xl border border-white/8 bg-slate-900/35 p-3">
                  <div className="flex items-center gap-2 text-sky-300">
                    <MountainIcon size={14} />
                    <p className="text-[10px] font-black uppercase tracking-[0.18em]">Next Steps</p>
                  </div>
                  <div className="mt-3 flex flex-col gap-2">
                    {nextStepSuggestions.slice(0, 3).map(({ mountain, collectionName, remainingCount }) => (
                      <button
                        key={`mobile-next-step-${collectionName}-${mountain.id}`}
                        onClick={() => openMountain(mountain)}
                        className="w-full rounded-2xl border border-slate-800/80 bg-slate-950/60 px-3 py-2.5 text-left transition-colors hover:bg-slate-800/70"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className={`mt-1 h-2.5 w-2.5 rounded-full flex-shrink-0 ${getElevationTierStyle(mountain.elevation).dot}`} />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white truncate">{mountain.name}</p>
                            <p className="mt-1 text-[11px] font-mono text-slate-500 truncate">{collectionName}</p>
                            <p className="mt-1 text-[11px] text-sky-300/80">{remainingCount} summits left</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {mobilePanel === 'search' && (
          <div className="pointer-events-auto glass-heavy glass-highlight rounded-3xl max-h-[48vh] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="p-4 border-b border-white/6 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">Search</p>
                <p className="text-sm text-slate-300 mt-1">Find peaks without covering the globe.</p>
              </div>
              <button
                onClick={() => setMobilePanel(null)}
                className="glass-btn p-2 rounded-full text-slate-400 hover:text-white"
                aria-label="Close search panel"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-3">
              <input
                autoFocus
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search mountains..."
                className="w-full glass-input text-white text-sm p-3 rounded-2xl outline-none placeholder:text-slate-500"
              />
            </div>
            <div className="px-3 pb-3">
              <div className="flex flex-wrap gap-1.5">
                {elevationRanges.map(range => (
                  (() => {
                    const style = getElevationTierStyle(range.previewElevation)
                    const isActive = elevationRange.min === range.min && elevationRange.max === range.max
                    return (
                      <button
                        key={`mobile-elevation-filter-${range.label}`}
                        type="button"
                        onClick={() => setElevationRange({ min: range.min, max: range.max })}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors ${
                          isActive
                            ? `${style.bgActive} ${style.text} outline outline-1 ${style.border}`
                            : `bg-slate-900/50 ${style.text} hover:bg-slate-800/70`
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <MountainIcon size={10} className={style.text} />
                          <span>{range.shortLabel}</span>
                        </span>
                      </button>
                    )
                  })()
                ))}
              </div>
            </div>
            <div className="px-3 pb-3 pt-0">
              <div className="flex flex-wrap gap-1.5">
                {searchFilterOptions.map(option => (
                  <button
                    key={`mobile-search-filter-${option.id}`}
                    type="button"
                    onClick={() => setSearchSourceFilter(option.id)}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors ${
                      searchSourceFilter === option.id
                        ? 'bg-blue-600/20 text-blue-300 outline outline-1 outline-blue-500/40'
                        : 'bg-slate-900/50 text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                    }`}
                  >
                    {option.label} {option.count}
                  </button>
                ))}
              </div>
            </div>
            <div className="px-3 pb-3 pt-0">
              <div className="flex flex-wrap gap-1.5">
                {COLLECTIONS.map(collection => {
                  const accent = getCollectionAccent(collection.id)
                  const isActive = activeCollectionId === collection.id
                  return (
                    <button
                      key={`mobile-collection-filter-${collection.id}`}
                      type="button"
                      onClick={() => toggleCollectionFilter(collection.id)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors border ${
                        isActive
                          ? `${accent.activeBg} ${accent.text} ${accent.border}`
                          : `${accent.bg} ${accent.text} border-white/8 hover:bg-slate-800/70`
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Layers3 size={10} />
                        <span>{collection.name}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
            {(activeSearchFilterTokens.length > 0 || searchQuery.trim().length > 0) && (
              <div className="px-3 pb-3 pt-0">
                <div className="rounded-2xl border border-white/6 bg-slate-950/45 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Active Filters</p>
                    {activeSearchFilterTokens.length > 0 && (
                      <button
                        type="button"
                        onClick={resetSearchFilters}
                        className="rounded-full border border-white/8 bg-slate-900/70 px-2.5 py-1 text-[10px] font-bold text-slate-300 transition-colors hover:bg-slate-800/80"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {searchQuery.trim().length > 0 && (
                      <span className="rounded-full border border-white/8 bg-slate-900/70 px-2.5 py-1 text-[10px] font-semibold text-slate-200">
                        Query: {searchQuery.trim()}
                      </span>
                    )}
                    {activeSearchFilterTokens.map(token => (
                      <span key={`mobile-${token.key}`} className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${token.tone}`}>
                        {token.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div className="max-h-[32vh] overflow-y-auto border-t border-slate-800">
              {searchPanelMountains.length > 0 ? (
                searchPanelMountains.map(mountain => (
                  <button
                    key={`mobile-search-${searchSourceFilter}-${mountain.id}`}
                    onClick={() => openMountainFromSearch(mountain)}
                    className="w-full text-left px-3 py-3 hover:bg-slate-800/60 transition-colors flex items-center gap-2 border-b border-slate-800/50 last:border-0"
                  >
                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${getElevationTierStyle(mountain.elevation).dot}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <p className="text-sm font-bold text-white truncate">{mountain.name}</p>
                        {favoriteIds.has(mountain.id) && <Star size={10} className="text-amber-400 fill-current flex-shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-500 font-mono truncate">{mountain.elevation.toLocaleString()} ft / {mountain.range}</p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-5 text-center">
                  <p className="text-sm font-bold text-slate-200">{searchEmptyStateCopy.title}</p>
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed">{searchEmptyStateCopy.detail}</p>
                  {(activeSearchFilterTokens.length > 0 || searchQuery.trim().length > 0) && (
                    <div className="mt-3 flex items-center justify-center gap-2">
                      {searchQuery.trim().length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="rounded-full border border-white/8 bg-slate-900/70 px-3 py-1.5 text-[10px] font-bold text-slate-200 transition-colors hover:bg-slate-800/80"
                        >
                          Clear query
                        </button>
                      )}
                      {activeSearchFilterTokens.length > 0 && (
                        <button
                          type="button"
                          onClick={resetSearchFilters}
                          className="rounded-full border border-white/8 bg-slate-900/70 px-3 py-1.5 text-[10px] font-bold text-slate-200 transition-colors hover:bg-slate-800/80"
                        >
                          Reset filters
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {mobilePanel === 'view' && (
          <div className="pointer-events-auto glass-heavy glass-highlight rounded-3xl p-4 max-h-[48vh] overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">View Controls</p>
                <p className="text-sm text-slate-300 mt-1">Adjust atmosphere, terrain, and visible elevation tiers.</p>
              </div>
              <button
                onClick={() => setMobilePanel(null)}
                className="glass-btn p-2 rounded-full text-slate-400 hover:text-white"
                aria-label="Close view controls"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/6 bg-slate-900/35 px-3 py-2">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Session</p>
                  <p className="mt-1 text-[11px] text-slate-400">Restore the default look at any time.</p>
                </div>
                <button
                  onClick={resetGraphicsSettings}
                  className="rounded-full border border-white/8 bg-slate-900/70 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-slate-200 transition-colors hover:bg-slate-800/80"
                >
                  Reset
                </button>
              </div>

              <div className="rounded-2xl border border-white/6 bg-slate-900/40 p-3">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Atmosphere</p>
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                    <span>Opacity</span>
                    <span>{(cloudOpacity * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range" min="0" max="1" step="0.01" value={cloudOpacity}
                    onChange={(e) => setCloudOpacity(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-2 mt-3">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                    <span>Density</span>
                    <span>{cloudDensity.toFixed(1)}</span>
                  </div>
                  <input
                    type="range" min="0.5" max="8" step="0.1" value={cloudDensity}
                    onChange={(e) => setCloudDensity(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                <div className="flex flex-col gap-2 mt-3">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                    <span>Brightness</span>
                    <span>{Math.round(brightness * 100)}%</span>
                  </div>
                  <input
                    type="range" min="0.55" max="2.6" step="0.01" value={brightness}
                    onChange={(e) => setBrightness(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                </div>

                <div className="flex flex-col gap-2 mt-3">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                    <span>Cloud Speed</span>
                    <span>{cloudSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range" min="0" max="3" step="0.05" value={cloudSpeed}
                    onChange={(e) => setCloudSpeed(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                </div>

              </div>

              <div className="rounded-2xl border border-white/6 bg-slate-900/40 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Terrain Detail</p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={decreaseDetail}
                      disabled={polygonDetail <= 40}
                      className="p-2 rounded-full glass-btn disabled:opacity-50 disabled:cursor-not-allowed text-white"
                    >
                      <Minus size={16} />
                    </button>
                    <div className="w-8 text-center font-mono text-lg font-bold">
                      {polygonDetail}
                    </div>
                    <button
                      onClick={increaseDetail}
                      disabled={polygonDetail >= 150}
                      className="p-2 rounded-full glass-btn disabled:opacity-50 disabled:cursor-not-allowed text-white"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setIsSimplified(!isSimplified)}
                    className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                      isSimplified
                        ? 'glass-btn !border-amber-500/50 text-amber-400'
                        : 'glass-btn text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Map
                  </button>
                  <button
                    onClick={() => setIsBlended(!isBlended)}
                    className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                      isBlended
                        ? 'glass-btn !border-emerald-500/50 text-emerald-400'
                        : 'glass-btn text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Color
                  </button>
                  <button
                    onClick={() => setIsSmoothShaded(!isSmoothShaded)}
                    className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                      isSmoothShaded
                        ? 'glass-btn !border-violet-500/50 text-violet-400'
                        : 'glass-btn text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Shade
                  </button>
                </div>

                <div className="mt-3 rounded-2xl border border-slate-800/80 bg-slate-950/60 px-3 py-2.5">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                    <span>Geometry Blend</span>
                    <span>{Math.round(geometryBlendAmount * 100)}%</span>
                  </div>
                  <input
                    type="range" min="0" max="1" step="0.01" value={geometryBlendAmount}
                    onChange={(e) => setGeometryBlendAmount(parseFloat(e.target.value))}
                    className="mt-2 w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-white/6 bg-slate-900/40 p-3">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <MountainIcon size={12} />
                  Elevation Range
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {elevationRanges.map(range => (
                    <button
                      key={`mobile-${range.label}`}
                      onClick={() => setElevationRange({ min: range.min, max: range.max })}
                      className={`text-left px-3 py-2.5 rounded-2xl text-[11px] font-medium transition-colors ${
                        elevationRange.min === range.min && elevationRange.max === range.max
                          ? 'bg-blue-600/20 outline outline-1 outline-blue-500/50'
                          : 'hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full border ${getElevationTierStyle(range.previewElevation).border} ${elevationRange.min === range.min && elevationRange.max === range.max ? getElevationTierStyle(range.previewElevation).bgActive : 'bg-slate-900/70'}`}>
                          <MountainIcon size={12} className={getElevationTierStyle(range.previewElevation).text} />
                        </span>
                        <span className={`leading-tight ${getElevationTierStyle(range.previewElevation).text}`}>{range.label}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="sm:hidden absolute left-3 right-3 bottom-3 z-30 pointer-events-auto">
        <div className="glass-heavy rounded-3xl px-3 py-2.5 flex items-center justify-between gap-2">
          {[
            { id: 'search' as const, label: 'Search', icon: Search },
            { id: 'journey' as const, label: 'Journey', icon: MountainIcon },
          ].map(item => {
            const Icon = item.icon
            const isActive = mobilePanel === item.id
            return (
              <button
                key={item.id}
                onClick={() => setMobilePanel(current => current === item.id ? null : item.id)}
                className={`flex-1 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-colors flex items-center justify-center gap-2 ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-300 outline outline-1 outline-blue-500/40'
                    : 'text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <Icon size={15} />
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Badge Tracker Modal */}
      {showTracker && (
        <BadgeTrackerModal
          completionCount={completionCount}
          totalCount={totalCount}
          selectedBadgeDetail={selectedTrackerBadgeDetail}
          collectionBadgeCards={collectionBadgeCards}
          leaderboardAchievementBadges={leaderboardAchievementBadges}
          groupedMountains={groupedMountains}
          completedIds={completedIds}
          collectionMap={collectionMap}
          summitCountByMountainId={summitCountByMountainId}
          onClose={() => setShowTracker(false)}
          onSelectPeakBadge={(mountainId) => setSelectedTrackerBadge({ type: 'peak', id: mountainId })}
          onSelectCollectionBadge={(badgeId) => setSelectedTrackerBadge({ type: 'collection', id: badgeId })}
          onSelectAchievementBadge={(badgeId) => setSelectedTrackerBadge({ type: 'achievement', id: badgeId })}
        />
      )}
      {showProfilePanel && (
        <ProfilePanel
          stats={profileStats}
          recentMountains={recentViewedMountains}
          latestDraft={latestDraft}
          closestCollections={closestCollections}
          activeChallenge={activeWeeklyChallenge}
          activeChallengeProgress={weeklyChallengeProgress}
          onClose={() => setShowProfilePanel(false)}
          onOpenJournalHistory={() => {
            setShowProfilePanel(false)
            setShowJournalHistory(true)
          }}
          onOpenMountain={(mountain) => {
            setShowProfilePanel(false)
            openMountain(mountain)
          }}
          onResumeDraft={(mountainId) => {
            setShowProfilePanel(false)
            resumeExpeditionDraft(mountainId)
          }}
          onOpenCollection={(collectionId) => {
            setShowProfilePanel(false)
            openCollectionDetail(collectionId)
          }}
          featuredTitle={featuredUserTitle}
        />
      )}

      {showJournalHistory && (
        <JournalHistoryPanel
          entries={allJournalEntries}
          onClose={() => setShowJournalHistory(false)}
          onOpenMountain={(mountain) => {
            setShowJournalHistory(false)
            openMountain(mountain)
          }}
        />
      )}

      {completionCelebration && (
        <CompletionToast
          celebration={completionCelebration}
          onClose={() => setCompletionCelebration(null)}
        />
      )}

      {activeRewards && (
        <RewardModal
          rewards={activeRewards}
          onClose={() => setActiveRewards(null)}
          onAction={nextActionPrompt ? () => {
            setActiveRewards(null)
            handlePromptAction()
          } : undefined}
          actionLabel={nextActionPrompt?.actionLabel ?? 'Keep climbing'}
        />
      )}

      {nextActionPrompt && (
        <NextActionPrompt
          prompt={nextActionPrompt}
          onAction={handlePromptAction}
          onClose={() => setNextActionPrompt(null)}
        />
      )}

      {setDetailCollection && setDetailCollectionProgress && (
        <SetDetailPanel
          collection={setDetailCollection}
          mountains={setDetailCollectionMountains}
          progress={setDetailCollectionProgress}
          completedIds={completedIds}
          favoriteIds={favoriteIds}
          onClose={() => setSetDetailCollectionId(null)}
          onOpenMountain={(mountain) => {
            setSetDetailCollectionId(null)
            openMountain(mountain)
          }}
        />
      )}

      {/* Selected Mountain Detail Panel */}
      {selectedMountain && (
        <MountainDetailPanel
          mountain={selectedMountain}
          favoriteIds={favoriteIds}
          completedIds={completedIds}
          journalEntries={journalEntries}
          selectedMountainCollections={selectedMountainCollections}
          selectedMountainRecommendations={selectedMountainRecommendations}
          compactMountainLeaderboard={compactMountainLeaderboard}
          mountainRankCategory={mountainRankCategory}
          activeCollectionId={activeCollectionId}
          placeholderBadges={selectedMountainPlaceholderBadges}
          onToggleFavorite={toggleFavorite}
          onClose={closeSelectedMountain}
          onToggleCompleted={toggleCompleted}
          onOpenPlanner={() => setShowExpeditionPlanner(true)}
          onOpenMountain={openMountain}
          onToggleCollectionFilter={toggleCollectionFilter}
          onOpenCollectionDetail={openCollectionDetail}
          onSaveJournal={handleJournalSave}
          onSetMountainRankCategory={setMountainRankCategory}
        />
      )}
      {/* Global Hall of Fame Modal */}
      {showGlobalLeaderboard && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center glass-overlay p-0 sm:p-6 pointer-events-auto text-white">
          <div className="glass-heavy w-full sm:max-w-4xl h-full sm:h-auto sm:max-h-[85vh] rounded-none sm:rounded-3xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-4 sm:p-6 pt-10 sm:pt-6 border-b border-white/[0.06] flex justify-between items-center">
              <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 sm:gap-3">
                <Crown size={24} className="text-amber-400 drop-shadow-md" /> 
                Global Hall of Fame
              </h2>
              <button 
                onClick={() => setShowGlobalLeaderboard(false)}
                className="p-2 glass-btn rounded-full text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="flex flex-col sm:flex-row flex-1 overflow-hidden">
              {/* Sidebar Tabs */}
              <div className="w-full sm:w-64 bg-slate-900/50 border-b sm:border-b-0 sm:border-r border-slate-800 p-2 sm:p-4 flex flex-row sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto shrink-0 [&::-webkit-scrollbar]:hidden">
                 {Object.entries(GLOBAL_LEADERBOARDS).map(([key, data]) => (
                   <button 
                     key={key}
                     onClick={() => setGlobalCategory(key as keyof typeof GLOBAL_LEADERBOARDS)}
                     className={`whitespace-nowrap sm:whitespace-normal text-left px-4 py-2 sm:p-3.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex-shrink-0 ${globalCategory === key ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50 scale-105' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
                   >
                     {data.title}
                   </button>
                 ))}
              </div>
              
              {/* Content Main */}
              <div className="flex-1 p-4 sm:p-8 bg-slate-900 overflow-y-auto">
                <div className="max-w-xl mx-auto">
                  <LeaderboardCard 
                    title={GLOBAL_LEADERBOARDS[globalCategory].title}
                    description={GLOBAL_LEADERBOARDS[globalCategory].description}
                    entries={GLOBAL_LEADERBOARDS[globalCategory].entries}
                    valueLabel={['most_summits', 'winter_8000'].includes(globalCategory) ? 'Summits' : (globalCategory === 'endurance' ? 'Elevation' : 'Time')}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expedition Planner Modal */}
      {showExpeditionPlanner && selectedMountain && (
        <ExpeditionPlanner
          mountain={selectedMountain}
          onSaveDraft={handleDraftSaved}
          onClose={() => setShowExpeditionPlanner(false)}
        />
      )}

    </div>
  )
}


