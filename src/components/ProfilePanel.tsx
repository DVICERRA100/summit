import { Mountain } from '../data/mountains'
import { ExpeditionDraftSummary } from '../utils/expeditionStorage'
import { ProfileStats } from '../utils/profileStats'
import { CollectionProgress } from '../utils/collectionUtils'
import { WeeklyChallenge } from '../data/weeklyChallenges'
import { X, Mountain as MountainIcon, Star, Route, Clock3, Compass, Trophy, Target, BookOpen } from 'lucide-react'
import { JourneyRecapCard } from './JourneyRecapCard'

interface ProfilePanelProps {
  stats: ProfileStats
  recentMountains: Mountain[]
  latestDraft: ExpeditionDraftSummary | null
  closestCollections: CollectionProgress[]
  activeChallenge: WeeklyChallenge
  activeChallengeProgress: number
  onClose: () => void
  onOpenJournalHistory: () => void
  onOpenMountain: (mountain: Mountain) => void
  onResumeDraft: (mountainId: string) => void
  onOpenCollection: (collectionId: string) => void
  featuredTitle?: {
    title: string
    detail: string
    mountainName: string
  } | null
}

function formatRelativeTime(iso: string): string {
  const timestamp = Date.parse(iso)
  if (Number.isNaN(timestamp)) return 'Recently'

  const diffMs = Date.now() - timestamp
  const minutes = Math.round(diffMs / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d ago`

  return `${Math.round(days / 7)}w ago`
}

function buildDraftDetails(latestDraft: ExpeditionDraftSummary): string {
  const parts: string[] = []
  if (latestDraft.routeName) parts.push('Route ready')
  if (latestDraft.itineraryDays > 0) parts.push(`${latestDraft.itineraryDays} days`)
  if (latestDraft.totalGearCount > 0) parts.push(`${latestDraft.checkedGearCount}/${latestDraft.totalGearCount} gear`)
  if (latestDraft.permitCount > 0) parts.push(`${latestDraft.permitCount} permits`)
  return parts.join(' / ')
}

export function ProfilePanel({ stats, recentMountains, latestDraft, closestCollections, activeChallenge, activeChallengeProgress, onClose, onOpenJournalHistory, onOpenMountain, onResumeDraft, onOpenCollection, featuredTitle = null }: ProfilePanelProps) {
  return (
    <div className="absolute inset-0 z-[110] flex items-center justify-center glass-overlay p-0 sm:p-6 pointer-events-auto text-white">
      <div className="glass-heavy w-full sm:max-w-4xl h-full sm:h-auto sm:max-h-[85vh] rounded-none sm:rounded-3xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="p-4 sm:p-6 pt-10 sm:pt-6 border-b border-white/[0.06] flex justify-between items-center">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">Personal Progress</p>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">Your Climbing Profile</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 glass-btn rounded-full text-slate-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-900/50 flex flex-col gap-6">
          <JourneyRecapCard
            stats={stats}
            challenge={activeChallenge}
            challengeProgress={activeChallengeProgress}
            featuredTitle={featuredTitle}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass p-4 rounded-2xl col-span-1 sm:col-span-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-emerald-400">Overview</p>
                  <p className="text-3xl font-black text-white mt-2">{stats.completedCount}<span className="text-slate-500 text-lg ml-2">/ {stats.totalMountains}</span></p>
                  <p className="text-sm text-slate-400 mt-1">Summits completed</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
                  <Trophy size={24} />
                </div>
              </div>
              <div className="mt-4 w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(4, stats.completionRate * 100)}%` }}
                />
              </div>
              {featuredTitle && (
                <div className="mt-4 rounded-2xl border border-amber-400/22 bg-gradient-to-r from-amber-500/14 via-yellow-500/10 to-sky-500/12 px-4 py-3 shadow-[0_0_28px_rgba(251,191,36,0.18)]">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-300">Title Unlocked</p>
                  <p className="mt-1 text-base font-black text-white">{featuredTitle.title}</p>
                  <p className="mt-1 text-[11px] text-amber-100/80">{featuredTitle.detail} · {featuredTitle.mountainName}</p>
                </div>
              )}
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-slate-900/40 border border-white/6 p-3">
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.16em]">Total Elevation</p>
                  <p className="text-white font-bold mt-1">{stats.totalCompletedElevation.toLocaleString()} ft</p>
                </div>
                <div className="rounded-xl bg-slate-900/40 border border-white/6 p-3">
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.16em]">Continents</p>
                  <p className="text-white font-bold mt-1">{stats.completedContinentCount} completed</p>
                </div>
              </div>
            </div>

            <div className="glass p-4 rounded-2xl">
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-amber-300">Highlights</p>
              <div className="mt-4 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-400/20">
                    <Star size={16} className="fill-current" />
                  </div>
                  <div>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.16em]">Favorites</p>
                    <p className="text-white font-bold">{stats.favoriteCount} saved peaks</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-blue-500/15 text-blue-300 border border-blue-400/20">
                    <MountainIcon size={16} />
                  </div>
                  <div>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.16em]">Highest Summit</p>
                    <p className="text-white font-bold">
                      {stats.highestCompletedMountain ? stats.highestCompletedMountain.name : 'Not yet logged'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-violet-500/15 text-violet-300 border border-violet-400/20">
                    <Compass size={16} />
                  </div>
                  <div>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.16em]">Most Climbed Range</p>
                    <p className="text-white font-bold">{stats.mostCompletedRange ?? 'Still exploring'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass p-4 rounded-2xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">Recent Activity</p>
                  <p className="text-sm text-slate-500 mt-1">Jump back into the peaks you explored recently.</p>
                </div>
                <Clock3 size={16} className="text-slate-400" />
              </div>

              <div className="mt-4 flex flex-col gap-2">
                {recentMountains.length > 0 ? recentMountains.slice(0, 4).map(mountain => (
                  <button
                    key={mountain.id}
                    onClick={() => onOpenMountain(mountain)}
                    className="w-full text-left rounded-xl border border-white/6 bg-slate-900/40 hover:bg-slate-800/50 transition-colors px-3 py-3"
                  >
                    <p className="text-sm font-bold text-white truncate">{mountain.name}</p>
                    <p className="text-[11px] text-slate-500 mt-1">{mountain.elevation.toLocaleString()} ft · {mountain.range}</p>
                  </button>
                )) : (
                  <div className="rounded-xl border border-dashed border-white/8 bg-slate-900/30 px-4 py-6 text-center text-sm text-slate-500">
                    Start exploring mountains to build your activity trail.
                  </div>
                )}
              </div>
            </div>

            <div className="glass p-4 rounded-2xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-blue-300">Planning Momentum</p>
                  <p className="text-sm text-slate-500 mt-1">Keep active expedition planning close at hand.</p>
                </div>
                <Route size={16} className="text-blue-300" />
              </div>

              {latestDraft ? (
                <button
                  onClick={() => onResumeDraft(latestDraft.mountainId)}
                  className="mt-4 w-full text-left rounded-2xl border border-blue-500/20 bg-blue-500/10 hover:bg-blue-500/15 transition-colors p-4"
                >
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-300">Latest Draft</p>
                  <p className="text-sm font-bold text-white mt-2">{latestDraft.mountainName}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{latestDraft.routeName ?? 'Expedition planner draft'}</p>
                  {buildDraftDetails(latestDraft) && (
                    <p className="text-[10px] text-slate-500 mt-1">{buildDraftDetails(latestDraft)}</p>
                  )}
                  <p className="text-[10px] text-slate-500 mt-2">Updated {formatRelativeTime(latestDraft.updatedAt)}</p>
                </button>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-white/8 bg-slate-900/30 px-4 py-6 text-center text-sm text-slate-500">
                  No saved expedition drafts yet. Start planning your next summit push.
                </div>
              )}

              <div className="mt-4 rounded-xl bg-slate-900/40 border border-white/6 p-3">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Continents Completed</p>
                <p className="text-sm text-white font-bold mt-2">
                  {stats.completedContinents.length > 0 ? stats.completedContinents.join(' · ') : 'None yet'}
                </p>
              </div>
            </div>
          </div>

          <div className="glass p-4 rounded-2xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-emerald-300">Climb Memories</p>
                <p className="text-sm text-slate-500 mt-1">Browse your full journal timeline across every summit.</p>
              </div>
              <button
                onClick={onOpenJournalHistory}
                className="rounded-2xl px-3 py-2 bg-emerald-500/15 border border-emerald-400/20 text-emerald-200 text-sm font-semibold hover:bg-emerald-500/20 transition-colors inline-flex items-center gap-2"
              >
                <BookOpen size={14} />
                Open Journal
              </button>
            </div>
          </div>

          <div className="glass p-4 rounded-2xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-violet-300">Closest Collections</p>
                <p className="text-sm text-slate-500 mt-1">The curated goals you are closest to finishing.</p>
              </div>
              <Target size={16} className="text-violet-300" />
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {closestCollections.length > 0 ? closestCollections.map(progress => (
                <div key={progress.collection.id} className="rounded-2xl border border-white/6 bg-slate-900/40 p-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">{progress.collection.name}</p>
                  <p className="text-sm text-slate-400 mt-2">{progress.collection.description}</p>
                  <div className="mt-4 w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-violet-500 to-blue-400 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(8, progress.completionRate * 100)}%` }}
                    />
                  </div>
                  <p className="text-sm font-bold text-white mt-3">
                    {progress.completedCount}/{progress.totalCount} summits
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">{progress.remainingCount} remaining</p>
                  <button
                    onClick={() => onOpenCollection(progress.collection.id)}
                    className="mt-3 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-[10px] font-black text-violet-200 transition-colors hover:bg-violet-500/16"
                  >
                    Open Set Guide
                  </button>
                </div>
              )) : (
                <div className="sm:col-span-3 rounded-xl border border-dashed border-white/8 bg-slate-900/30 px-4 py-6 text-center text-sm text-slate-500">
                  Complete a few summits and your closest collections will show up here.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
