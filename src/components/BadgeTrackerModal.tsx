import { Crown, Layers3, Mountain as MountainIcon, Trophy, X } from 'lucide-react'
import type { Mountain } from '../data/mountains'
import type { SummitCollection } from '../data/collections'
import { getElevationTierStyle } from '../utils/ui'

export interface TrackerBadgeCard {
  key: string
  title: string
  subtitle: string
  detail: string
  stat: number | string
  maxStat?: number | null
  tone: string
  earned: boolean
}

export interface TrackerBadgeDetail {
  title: string
  subtitle: string
  description: string
  stat: string
  meta: string[]
  chips: string[]
}

export interface GroupedMountainSection {
  name: string
  peaks: Mountain[]
}

interface BadgeTrackerModalProps {
  completionCount: number
  totalCount: number
  selectedBadgeDetail: TrackerBadgeDetail | null
  collectionBadgeCards: TrackerBadgeCard[]
  leaderboardAchievementBadges: TrackerBadgeCard[]
  groupedMountains: GroupedMountainSection[]
  completedIds: Set<string>
  collectionMap: Map<string, SummitCollection[]>
  summitCountByMountainId: Map<string, number>
  onClose: () => void
  onSelectPeakBadge: (mountainId: string) => void
  onSelectCollectionBadge: (badgeId: string) => void
  onSelectAchievementBadge: (badgeId: string) => void
}

export function BadgeTrackerModal({
  completionCount,
  totalCount,
  selectedBadgeDetail,
  collectionBadgeCards,
  leaderboardAchievementBadges,
  groupedMountains,
  completedIds,
  collectionMap,
  summitCountByMountainId,
  onClose,
  onSelectPeakBadge,
  onSelectCollectionBadge,
  onSelectAchievementBadge,
}: BadgeTrackerModalProps) {
  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center glass-overlay p-2 sm:p-6 pointer-events-auto">
      <div className="glass-heavy w-full max-w-2xl max-h-[90vh] sm:max-h-[85vh] rounded-2xl sm:rounded-3xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="p-4 sm:p-6 border-b border-white/[0.06] flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-amber-500/20 rounded-xl">
              <Trophy size={24} className="text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Peak Collection</h2>
              <p className="text-xs text-slate-500 font-mono">{completionCount} summits out of {totalCount} total peaks</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-slate-800/80 border border-slate-700 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-900/50">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4 mb-6 bg-slate-800/40 p-3 rounded-2xl border border-slate-700/50">
            {[
              { label: '26k+', color: 'bg-violet-500' },
              { label: '20k+', color: 'bg-rose-500' },
              { label: '14k+', color: 'bg-amber-500' },
              { label: '12k+', color: 'bg-orange-500' },
              { label: '10k+', color: 'bg-emerald-500' },
              { label: '<10k', color: 'bg-sky-500' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${item.color} shadow-sm`} />
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</span>
              </div>
            ))}
          </div>

          {selectedBadgeDetail && (
            <div className="mb-6 rounded-2xl border border-white/8 bg-slate-900/45 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-300">{selectedBadgeDetail.subtitle}</p>
                  <p className="mt-2 text-lg font-black text-white">{selectedBadgeDetail.title}</p>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">{selectedBadgeDetail.description}</p>
                </div>
                <div className="rounded-full border border-sky-400/20 bg-sky-500/10 px-2.5 py-1 text-[10px] font-black text-sky-200">
                  {selectedBadgeDetail.stat}
                </div>
              </div>
              {(selectedBadgeDetail.meta.length > 0 || selectedBadgeDetail.chips.length > 0) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedBadgeDetail.meta.map(meta => (
                    <span key={meta} className="rounded-full border border-white/8 bg-slate-950/70 px-2.5 py-1 text-[10px] font-semibold text-slate-300">
                      {meta}
                    </span>
                  ))}
                  {selectedBadgeDetail.chips.map(chip => (
                    <span key={chip} className="rounded-full border border-violet-400/20 bg-violet-500/10 px-2.5 py-1 text-[10px] font-semibold text-violet-200">
                      {chip}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {(collectionBadgeCards.length > 0 || leaderboardAchievementBadges.length > 0) && (
            <div className="flex flex-col gap-6 mb-8">
              {collectionBadgeCards.length > 0 && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-violet-300 bg-violet-500/10 px-3 py-1 rounded-full border border-violet-400/20">
                      Set Accomplishments
                    </h4>
                    <div className="h-px bg-slate-800/80 flex-1" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {collectionBadgeCards.map(badge => (
                      <button
                        key={badge.key}
                        type="button"
                        onClick={() => onSelectCollectionBadge(badge.key)}
                        className={`relative rounded-2xl border p-3 text-center transition-all hover:scale-[1.02] ${badge.earned ? badge.tone : 'border-slate-700/70 bg-slate-900/35 text-slate-300 grayscale'}`}
                      >
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-white/8 bg-slate-950/60">
                          <Layers3 size={34} className={badge.earned ? 'text-violet-200' : 'text-slate-500'} />
                        </div>
                        <p className="mt-3 text-[11px] font-black uppercase tracking-[0.08em] leading-tight text-white">
                          {badge.title}
                        </p>
                        <div className="absolute bottom-2 right-2 rounded-full border border-white/8 bg-slate-950/80 px-2 py-0.5 text-[10px] font-black text-white">
                          +{badge.stat}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {leaderboardAchievementBadges.length > 0 && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-300 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-400/20">
                      Leaderboard Badges
                    </h4>
                    <div className="h-px bg-slate-800/80 flex-1" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {leaderboardAchievementBadges.map(badge => (
                      <button
                        key={badge.key}
                        type="button"
                        onClick={() => onSelectAchievementBadge(badge.key)}
                        className={`relative rounded-2xl border p-3 text-center transition-all hover:scale-[1.02] ${badge.earned ? badge.tone : 'border-slate-700/70 bg-slate-900/35 text-slate-300 grayscale'}`}
                      >
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-white/8 bg-slate-950/60">
                          <Crown size={34} className={badge.earned ? 'text-amber-200' : 'text-slate-500'} />
                        </div>
                        <p className="mt-3 text-[11px] font-black uppercase tracking-[0.08em] leading-tight text-white">
                          {badge.title}
                        </p>
                        <div className="absolute bottom-2 right-2 rounded-full border border-white/8 bg-slate-950/80 px-2 py-0.5 text-[10px] font-black text-white">
                          +{badge.stat}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-10">
            {groupedMountains.map(section => (
              <div key={section.name} className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700/50">
                    {section.name}
                  </h4>
                  <div className="h-px bg-slate-800/80 flex-1" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                  {section.peaks.map(mountain => {
                    const isCompleted = completedIds.has(mountain.id)
                    const tier = getElevationTierStyle(mountain.elevation)
                    const summitCount = summitCountByMountainId.get(mountain.id) ?? 0
                    const mountainCollections = collectionMap.get(mountain.id) ?? []

                    return (
                      <button
                        key={mountain.id}
                        type="button"
                        onClick={() => onSelectPeakBadge(mountain.id)}
                        className={`
                          relative aspect-square rounded-2xl border flex flex-col items-center justify-center p-3 transition-all hover:scale-105 active:scale-95
                          ${isCompleted
                            ? `${tier.bgActive} ${tier.border} ${tier.text} shadow-lg shadow-black/20`
                            : 'bg-slate-800/30 border-slate-700/50 text-slate-600 grayscale opacity-50'
                          }
                        `}
                      >
                        {mountain.badgeUrl ? (
                          <div className="w-full h-full relative flex items-center justify-center">
                            <img
                              src={mountain.badgeUrl}
                              alt={mountain.name}
                              className="w-full h-full object-contain drop-shadow-xl"
                            />
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2">
                            <div className={`p-2 rounded-xl ${isCompleted ? 'bg-slate-900/50' : ''}`}>
                              <MountainIcon size={24} className={isCompleted ? 'drop-shadow-sm' : ''} />
                            </div>
                            <span className="text-[10px] font-black leading-tight text-center w-full px-1 truncate line-clamp-2">
                              {mountain.name.replace(/^Mount\s|^Mt\.?\s/i, '')}
                            </span>
                          </div>
                        )}

                        {mountainCollections.length > 0 && (
                          <span className="sr-only">{mountainCollections.map(collection => collection.name).join(', ')}</span>
                        )}

                        <div className="absolute bottom-2 right-2 rounded-full border border-white/8 bg-slate-950/80 px-2 py-0.5 text-[10px] font-black text-white">
                          +{summitCount}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
