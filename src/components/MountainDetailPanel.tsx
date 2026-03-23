import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { ChevronDown, Layers3, Mountain as MountainIcon, Star, User, X, type LucideIcon } from 'lucide-react'
import type { Mountain } from '../data/mountains'
import type { CollectionProgress } from '../utils/collectionUtils'
import type { MountainJournalEntry } from '../utils/profileStorage'
import type { MountainRecommendation } from '../utils/recommendations'
import type { CompactMountainLeaderboard } from '../utils/mountainLeaderboard'
import type { JournalEntryDraft } from './MountainJournal'
import { MountainJournal } from './MountainJournal'
import { MountainRouteStoryCard } from './MountainRouteStoryCard'
import { getCollectionAccent, getElevationTierLabel, getElevationTierStyle, getMountainLeaderTitle } from '../utils/ui'

interface PlaceholderBadge {
  key: string
  label: string
  icon: LucideIcon
  tone: string
}

interface MountainDetailPanelProps {
  mountain: Mountain
  favoriteIds: Set<string>
  completedIds: Set<string>
  journalEntries: MountainJournalEntry[]
  selectedMountainCollections: CollectionProgress[]
  selectedMountainRecommendations: MountainRecommendation[]
  compactMountainLeaderboard: CompactMountainLeaderboard
  mountainRankCategory: 'fkt' | 'most_ascents'
  activeCollectionId: string | null
  placeholderBadges: PlaceholderBadge[]
  onToggleFavorite: (mountainId: string) => void
  onClose: () => void
  onToggleCompleted: (mountainId: string) => void
  onOpenPlanner: () => void
  onOpenMountain: (mountain: Mountain) => void
  onToggleCollectionFilter: (collectionId: string) => void
  onOpenCollectionDetail: (collectionId: string) => void
  onSaveJournal: (draft: JournalEntryDraft) => void
  onSetMountainRankCategory: (category: 'fkt' | 'most_ascents') => void
}

export function MountainDetailPanel({
  mountain,
  favoriteIds,
  completedIds,
  journalEntries,
  selectedMountainCollections,
  selectedMountainRecommendations,
  compactMountainLeaderboard,
  mountainRankCategory,
  activeCollectionId,
  placeholderBadges,
  onToggleFavorite,
  onClose,
  onToggleCompleted,
  onOpenPlanner,
  onOpenMountain,
  onToggleCollectionFilter,
  onOpenCollectionDetail,
  onSaveJournal,
  onSetMountainRankCategory,
}: MountainDetailPanelProps) {
  const mobileSheetTouchStartRef = useRef<number | null>(null)
  const mobileSheetTouchDeltaRef = useRef(0)
  const [mobileDetailExpanded, setMobileDetailExpanded] = useState(false)
  const [showCollectionsExpanded, setShowCollectionsExpanded] = useState(false)
  const [showMountainLeaderboardExpanded, setShowMountainLeaderboardExpanded] = useState(false)
  const [showRecommendationsExpanded, setShowRecommendationsExpanded] = useState(false)

  useEffect(() => {
    setMobileDetailExpanded(false)
    setShowCollectionsExpanded(false)
    setShowMountainLeaderboardExpanded(false)
    setShowRecommendationsExpanded(false)
  }, [mountain.id])

  const handleMobileSheetTouchStart = (event: TouchEvent<HTMLButtonElement>) => {
    mobileSheetTouchStartRef.current = event.touches[0]?.clientY ?? null
    mobileSheetTouchDeltaRef.current = 0
  }

  const handleMobileSheetTouchMove = (event: TouchEvent<HTMLButtonElement>) => {
    if (mobileSheetTouchStartRef.current === null) return
    mobileSheetTouchDeltaRef.current = (event.touches[0]?.clientY ?? 0) - mobileSheetTouchStartRef.current
  }

  const handleMobileSheetTouchEnd = () => {
    const delta = mobileSheetTouchDeltaRef.current
    if (delta <= -24) setMobileDetailExpanded(true)
    if (delta >= 24) setMobileDetailExpanded(false)
    mobileSheetTouchStartRef.current = null
    mobileSheetTouchDeltaRef.current = 0
  }

  return (
    <div className="absolute left-2 right-2 bottom-[5.5rem] sm:bottom-6 sm:left-6 sm:right-auto sm:top-auto w-auto sm:w-[28rem] lg:w-[31rem] xl:w-[34rem] sm:max-w-[calc(100vw-3rem)] pointer-events-auto flex flex-col animate-in fade-in slide-in-from-left-5 duration-300 z-40">
      <div className={`summit-detail-shell glass-heavy glass-highlight p-4 sm:p-6 rounded-3xl w-full flex flex-col gap-3 transition-all duration-300 overflow-hidden ${
        mobileDetailExpanded ? 'is-expanded h-[74vh]' : 'max-h-[18.5rem]'
      } sm:max-h-[calc(100vh-3rem)] sm:h-auto`}>
        <div className={`summit-detail-scroll flex flex-col gap-3 min-h-0 ${mobileDetailExpanded ? 'flex-1 overflow-y-auto pr-1' : 'overflow-hidden'} sm:flex-1 sm:overflow-y-auto sm:pr-1`}>
          <button
            type="button"
            onClick={() => setMobileDetailExpanded(expanded => !expanded)}
            onTouchStart={handleMobileSheetTouchStart}
            onTouchMove={handleMobileSheetTouchMove}
            onTouchEnd={handleMobileSheetTouchEnd}
            className="sm:hidden -mt-1 mb-1 flex flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-slate-500 transition-colors hover:text-slate-300"
            aria-label={mobileDetailExpanded ? 'Collapse mountain details' : 'Expand mountain details'}
          >
            <span className="h-1.5 w-14 rounded-full bg-white/14" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
              {mobileDetailExpanded ? 'Collapse details' : 'Expand details'}
            </span>
          </button>

          <div className="relative flex flex-col gap-3">
            <div className="absolute right-0 top-0 flex items-start gap-2">
              <button
                onClick={() => onToggleFavorite(mountain.id)}
                className={`p-2 rounded-full transition border shadow-sm ${
                  favoriteIds.has(mountain.id)
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-slate-200'
                }`}
                aria-label={favoriteIds.has(mountain.id) ? 'Remove favorite' : 'Add favorite'}
              >
                <Star size={18} className={favoriteIds.has(mountain.id) ? 'fill-current' : ''} />
              </button>
              <button
                onClick={onClose}
                className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition shadow-sm"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex items-center gap-3 pr-24 sm:items-start sm:gap-4 min-w-0 flex-1">
              <div className="flex flex-col items-start gap-2 flex-shrink-0 self-start">
                {placeholderBadges.length > 0 && (
                  <div className="hidden sm:flex flex-wrap gap-1.5 max-w-[8rem] sm:max-w-[9rem]">
                    {placeholderBadges.map(badge => {
                      const Icon = badge.icon
                      return (
                        <div
                          key={badge.key}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-black uppercase tracking-[0.12em] ${badge.tone}`}
                        >
                          <Icon size={10} />
                          <span>{badge.label}</span>
                        </div>
                      )
                    })}
                  </div>
                )}

                {mountain.badgeUrl ? (
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-slate-800/50 rounded-2xl p-1 border border-slate-700/50 shadow-lg sm:scale-110 sm:-mt-1">
                    <img src={mountain.badgeUrl} alt="Badge" className="w-full h-full object-contain drop-shadow-md" />
                  </div>
                ) : (
                  <div className="p-2.5 sm:p-3 bg-blue-500/20 rounded-2xl border border-blue-500/30 self-start">
                    <MountainIcon className="text-blue-500" size={22} />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 pt-0.5 sm:pt-0">
                <h2 className="text-base sm:text-[1.95rem] font-black text-white leading-tight truncate sm:break-normal sm:whitespace-nowrap">
                  {mountain.name}
                </h2>
                <p className="text-blue-400 font-mono font-bold mt-1 text-sm sm:text-base">{mountain.elevation.toLocaleString()} ft</p>
                <p className="text-slate-500 text-xs mt-0.5 tracking-wide uppercase font-semibold break-words">{mountain.range}</p>

                {placeholderBadges.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 sm:hidden">
                    {placeholderBadges.map(badge => {
                      const Icon = badge.icon
                      return (
                        <div
                          key={`mobile-${badge.key}`}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-black uppercase tracking-[0.12em] ${badge.tone}`}
                        >
                          <Icon size={10} />
                          <span>{badge.label}</span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="sm:hidden flex flex-wrap gap-2">
            <div className="rounded-full border border-white/6 bg-slate-900/35 px-3 py-1.5">
              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-500">Collections</p>
              <p className="text-sm font-bold text-white mt-0.5">{selectedMountainCollections.length}</p>
            </div>
            <div className="rounded-full border border-white/6 bg-slate-900/35 px-3 py-1.5">
              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-500">Journal</p>
              <p className="text-sm font-bold text-white mt-0.5">{journalEntries.length}</p>
            </div>
            <div className="rounded-full border border-white/6 bg-slate-900/35 px-3 py-1.5">
              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-500">Next</p>
              <p className="text-sm font-bold text-white mt-0.5">{selectedMountainRecommendations.length}</p>
            </div>
            {selectedMountainCollections[0] && (
              <div className="min-w-0 flex-1 rounded-2xl border border-violet-400/12 bg-violet-500/8 px-3 py-2">
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-violet-300">Closest Set</p>
                <p className="mt-1 text-xs font-semibold text-white truncate">{selectedMountainCollections[0].collection.name}</p>
                <p className="mt-1 text-[10px] text-violet-200/75">{selectedMountainCollections[0].remainingCount} left</p>
              </div>
            )}
          </div>

          <div className={`${mobileDetailExpanded ? 'block' : 'hidden'} sm:block`}>
            <p className="text-slate-300 text-[13px] sm:text-sm leading-relaxed">{mountain.description}</p>

            <div className="mt-4 rounded-[1.4rem] border border-white/6 bg-slate-900/30 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-300">Mountain Snapshot</p>
                  <p className="mt-1 text-[11px] text-slate-500">Quick context for where this summit fits in your map.</p>
                </div>
                <div className={`rounded-full border px-2.5 py-1 text-[10px] font-black ${getElevationTierStyle(mountain.elevation).bgActive} ${getElevationTierStyle(mountain.elevation).text} ${getElevationTierStyle(mountain.elevation).border}`}>
                  {getElevationTierLabel(mountain.elevation)}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-2xl border border-white/6 bg-slate-950/45 px-3 py-2.5">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Continent</p>
                  <p className="mt-1 text-sm font-bold text-white">{mountain.continent}</p>
                </div>
                <div className="rounded-2xl border border-white/6 bg-slate-950/45 px-3 py-2.5">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Range</p>
                  <p className="mt-1 text-sm font-bold text-white truncate">{mountain.range}</p>
                </div>
                <div className="rounded-2xl border border-white/6 bg-slate-950/45 px-3 py-2.5">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Set Count</p>
                  <p className="mt-1 text-sm font-bold text-white">{selectedMountainCollections.length}</p>
                </div>
                <div className="rounded-2xl border border-white/6 bg-slate-950/45 px-3 py-2.5">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Status</p>
                  <p className={`mt-1 text-sm font-bold ${completedIds.has(mountain.id) ? 'text-emerald-300' : 'text-slate-200'}`}>
                    {completedIds.has(mountain.id) ? 'Summited' : 'Open Goal'}
                  </p>
                </div>
              </div>
            </div>

            <MountainRouteStoryCard mountain={mountain} entries={journalEntries} onOpenPlanner={onOpenPlanner} />

            {selectedMountainCollections.length > 0 && (
              <div className="mt-1 pt-4 border-t border-slate-700/60">
                <div className="rounded-[1.4rem] border border-white/6 bg-slate-900/30 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowCollectionsExpanded(expanded => !expanded)}
                    className="w-full px-4 py-3 text-left transition-colors hover:bg-slate-800/30"
                    aria-expanded={showCollectionsExpanded}
                    aria-label={showCollectionsExpanded ? 'Collapse collections' : 'Expand collections'}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">Collections</p>
                          <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-2 py-0.5 text-[10px] font-black text-violet-200">
                            {selectedMountainCollections.length}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                          {selectedMountainCollections[0]
                            ? `${selectedMountainCollections[0].collection.name} / ${selectedMountainCollections[0].remainingCount} left`
                            : 'Explore the sets this mountain belongs to.'}
                        </p>
                      </div>
                      <ChevronDown size={16} className={`mt-0.5 shrink-0 text-slate-400 transition-transform duration-200 ${showCollectionsExpanded ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {showCollectionsExpanded && (
                    <div className="px-4 pb-4 pt-1 border-t border-white/6">
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {selectedMountainCollections.map(progress => {
                          const accent = getCollectionAccent(progress.collection.id)
                          const isActive = activeCollectionId === progress.collection.id
                          return (
                            <button
                              key={`selected-collection-chip-${progress.collection.id}`}
                              type="button"
                              onClick={() => onToggleCollectionFilter(progress.collection.id)}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black transition-colors ${isActive ? `${accent.activeBg} ${accent.text} ${accent.border}` : `${accent.bg} ${accent.text} ${accent.border}`}`}
                            >
                              <Layers3 size={10} />
                              <span>{progress.collection.name}</span>
                              <span className="text-slate-200/80">{progress.completedCount}/{progress.totalCount}</span>
                            </button>
                          )
                        })}
                      </div>

                      <div className="mt-3 flex flex-col gap-2">
                        {selectedMountainCollections.map(progress => (
                          <div key={progress.collection.id} className="rounded-2xl border border-white/6 bg-slate-900/40 p-3">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-bold text-white">{progress.collection.name}</p>
                                <p className="text-[11px] text-slate-500 mt-1">{progress.collection.description}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs font-black text-violet-300">{progress.completedCount}/{progress.totalCount}</p>
                                <p className="text-[10px] text-slate-500 mt-1">{progress.remainingCount} left</p>
                              </div>
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-2">
                              <span className="text-[10px] text-slate-500">Part of this set</span>
                              <button
                                type="button"
                                onClick={() => onToggleCollectionFilter(progress.collection.id)}
                                className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition-colors ${
                                  activeCollectionId === progress.collection.id
                                    ? `${getCollectionAccent(progress.collection.id).activeBg} ${getCollectionAccent(progress.collection.id).text} ${getCollectionAccent(progress.collection.id).border}`
                                    : `${getCollectionAccent(progress.collection.id).bg} ${getCollectionAccent(progress.collection.id).text} ${getCollectionAccent(progress.collection.id).border}`
                                }`}
                              >
                                {activeCollectionId === progress.collection.id ? 'Viewing Set' : 'Explore Set'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenCollectionDetail(progress.collection.id)}
                                className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition-colors ${getCollectionAccent(progress.collection.id).bg} ${getCollectionAccent(progress.collection.id).text} ${getCollectionAccent(progress.collection.id).border}`}
                              >
                                Set Guide
                              </button>
                            </div>
                            <div className="mt-3 w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-violet-500 to-blue-400 rounded-full transition-all duration-500" style={{ width: `${Math.max(6, progress.completionRate * 100)}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <MountainJournal mountain={mountain} entries={journalEntries} onSave={onSaveJournal} />

            <div className="mt-4 pt-4 border-t border-slate-700/60">
              <div className="rounded-[1.4rem] border border-white/6 bg-slate-900/30 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowMountainLeaderboardExpanded(expanded => !expanded)}
                  className="w-full px-4 py-3 text-left transition-colors hover:bg-slate-800/30"
                  aria-expanded={showMountainLeaderboardExpanded}
                  aria-label={showMountainLeaderboardExpanded ? 'Collapse summit rankings' : 'Expand summit rankings'}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-300">Summit Rankings</p>
                        <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-black text-amber-200">
                          {mountainRankCategory === 'fkt' ? 'FKT' : 'Ascents'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {compactMountainLeaderboard.user.rank === 1
                          ? `You lead / ${getMountainLeaderTitle(mountain, mountainRankCategory)}`
                          : compactMountainLeaderboard.topEntries[0]
                          ? `${compactMountainLeaderboard.topEntries[0].name} leads / You ${compactMountainLeaderboard.user.rank ? `#${compactMountainLeaderboard.user.rank}` : 'unranked'}`
                          : 'Top 3 plus your current placement.'}
                      </p>
                    </div>
                    <ChevronDown size={16} className={`mt-0.5 shrink-0 text-slate-400 transition-transform duration-200 ${showMountainLeaderboardExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {showMountainLeaderboardExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-white/6">
                    <div className="mt-3 flex bg-slate-900/50 rounded-lg p-1 mb-3 border border-slate-700/50 shadow-inner">
                      <button
                        onClick={() => onSetMountainRankCategory('fkt')}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${mountainRankCategory === 'fkt' ? 'bg-slate-700 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                      >
                        Speed Records (FKT)
                      </button>
                      <button
                        onClick={() => onSetMountainRankCategory('most_ascents')}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${mountainRankCategory === 'most_ascents' ? 'bg-slate-700 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                      >
                        Most Ascents
                      </button>
                    </div>

                    <div className="rounded-2xl border border-slate-700/70 bg-slate-900/45 overflow-hidden shadow-xl">
                      <div className="px-4 py-3 border-b border-slate-700/60 bg-slate-900/35 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-slate-100">{mountainRankCategory === 'fkt' ? 'Fastest Known Times' : 'Lifetime Ascents'}</p>
                          <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500 mt-1">Top 3 + your placement</p>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">{mountainRankCategory === 'fkt' ? 'Time' : 'Ascents'}</p>
                      </div>

                      <div className="divide-y divide-slate-700/50">
                        {compactMountainLeaderboard.topEntries.map((entry, index) => (
                          <div key={entry.id} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] gap-3 items-center px-4 py-3">
                            <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-black ${
                              index === 0
                                ? 'bg-amber-500/15 text-amber-300 border border-amber-400/20'
                                : index === 1
                                  ? 'bg-slate-200/10 text-slate-200 border border-slate-400/20'
                                  : 'bg-orange-500/12 text-orange-300 border border-orange-400/20'
                            }`}>
                              #{index + 1}
                            </div>
                            <div className="min-w-0 flex items-center gap-3">
                              <img src={entry.avatar} alt={entry.name} className="w-8 h-8 rounded-full border border-slate-600 shadow-sm shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-white truncate">{entry.name}</p>
                                {index === 0 && <p className="text-[10px] text-amber-300 truncate mt-0.5">{getMountainLeaderTitle(mountain, mountainRankCategory)}</p>}
                                <p className="text-[10px] text-slate-500 truncate">{entry.country}</p>
                              </div>
                            </div>
                            <p className="text-right font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">{entry.value}</p>
                          </div>
                        ))}

                        <div className="px-4 py-3 bg-sky-500/6">
                          <div className="grid grid-cols-[2rem_minmax(0,1fr)_auto] gap-3 items-center">
                            <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-black ${
                              compactMountainLeaderboard.user.isRanked
                                ? 'bg-sky-500/15 text-sky-200 border border-sky-400/20'
                                : 'bg-slate-800 text-slate-400 border border-slate-700/80'
                            }`}>
                              {compactMountainLeaderboard.user.rank ? `#${compactMountainLeaderboard.user.rank}` : '-'}
                            </div>
                            <div className="min-w-0 flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full border border-sky-400/20 bg-sky-500/10 flex items-center justify-center shrink-0">
                                <User size={14} className="text-sky-200" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-white truncate">You</p>
                                {compactMountainLeaderboard.user.rank === 1 && <p className="text-[10px] text-amber-300 truncate mt-0.5">{getMountainLeaderTitle(mountain, mountainRankCategory)}</p>}
                                <p className="text-[10px] text-slate-400 truncate">{compactMountainLeaderboard.user.detail}</p>
                              </div>
                            </div>
                            <p className={`text-right font-mono text-xs font-semibold whitespace-nowrap ${compactMountainLeaderboard.user.isRanked ? 'text-sky-200' : 'text-slate-500'}`}>
                              {compactMountainLeaderboard.user.value}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {selectedMountainRecommendations.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-700/60">
                <div className="rounded-[1.4rem] border border-white/6 bg-slate-900/30 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowRecommendationsExpanded(expanded => !expanded)}
                    className="w-full px-4 py-3 text-left transition-colors hover:bg-slate-800/30"
                    aria-expanded={showRecommendationsExpanded}
                    aria-label={showRecommendationsExpanded ? 'Collapse recommended mountains' : 'Expand recommended mountains'}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-300">Recommended Next</p>
                          <span className="rounded-full border border-sky-400/20 bg-sky-500/10 px-2 py-0.5 text-[10px] font-black text-sky-200">
                            {selectedMountainRecommendations.length}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                          {selectedMountainRecommendations[0]
                            ? `${selectedMountainRecommendations[0].mountain.name} / ${selectedMountainRecommendations[0].reasons[0]}`
                            : 'See the best follow-up peaks for this summit.'}
                        </p>
                      </div>
                      <ChevronDown size={16} className={`mt-0.5 shrink-0 text-slate-400 transition-transform duration-200 ${showRecommendationsExpanded ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {showRecommendationsExpanded && (
                    <div className="px-4 pb-4 pt-1 border-t border-white/6">
                      <div className="mt-3 flex flex-col gap-2">
                        {selectedMountainRecommendations.map(recommendation => (
                          <button
                            key={recommendation.mountain.id}
                            onClick={() => onOpenMountain(recommendation.mountain)}
                            className="rounded-2xl border border-white/6 bg-slate-900/40 hover:bg-slate-800/50 transition-colors p-3 text-left"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-bold text-white">{recommendation.mountain.name}</p>
                                <p className="text-[11px] text-slate-500 mt-1">{recommendation.mountain.elevation.toLocaleString()} ft / {recommendation.mountain.range}</p>
                              </div>
                              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-300">Why This</p>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {recommendation.reasons.slice(0, 3).map(reason => (
                                <span
                                  key={`${recommendation.mountain.id}-${reason}`}
                                  className="inline-flex rounded-full border border-sky-400/20 bg-sky-500/10 px-2.5 py-1 text-[10px] font-semibold text-sky-200"
                                >
                                  {reason}
                                </span>
                              ))}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 sm:gap-3 pt-3 border-t border-slate-700/60 shrink-0">
          <button
            onClick={() => onToggleCompleted(mountain.id)}
            className={`flex-1 text-sm sm:text-base font-bold py-2.5 sm:py-3 rounded-xl shadow-lg transition-all hover:scale-[1.02] ${completedIds.has(mountain.id) ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/50' : 'bg-slate-700 hover:bg-slate-600 text-slate-200'}`}
          >
            {completedIds.has(mountain.id) ? 'Summited' : 'Mark as Summited'}
          </button>
          <button
            onClick={onOpenPlanner}
            className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-sm sm:text-base font-bold py-2.5 sm:py-3 rounded-xl shadow-lg shadow-blue-900/50 transition-all hover:scale-[1.02]"
          >
            Plan Expedition
          </button>
        </div>
      </div>
    </div>
  )
}
