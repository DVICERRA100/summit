import { useMemo, useState } from 'react'
import { Mountain } from '../data/mountains'
import { WeeklyChallenge } from '../data/weeklyChallenges'
import { ExpeditionDraftSummary } from '../utils/expeditionStorage'
import { Mountain as MountainIcon, Compass, Route, Target, CheckCircle2 } from 'lucide-react'

interface JourneyHubCardProps {
  lastViewedMountain: Mountain | null
  latestDraft: ExpeditionDraftSummary | null
  challenge: WeeklyChallenge
  progress: number
  onOpenMountain: (mountain: Mountain) => void
  onResumeDraft: (mountainId: string) => void
  onChallengeAction: () => void
  className?: string
}

type JourneyTab = 'resume' | 'challenge'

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

export function JourneyHubCard({
  lastViewedMountain,
  latestDraft,
  challenge,
  progress,
  onOpenMountain,
  onResumeDraft,
  onChallengeAction,
  className = '',
}: JourneyHubCardProps) {
  const clampedProgress = Math.min(progress, challenge.target)
  const completionRate = challenge.target > 0 ? clampedProgress / challenge.target : 0
  const isComplete = clampedProgress >= challenge.target
  const defaultTab: JourneyTab = latestDraft || lastViewedMountain ? 'resume' : 'challenge'
  const [activeTab, setActiveTab] = useState<JourneyTab>(defaultTab)
  const canResume = Boolean(latestDraft || lastViewedMountain)
  const primaryResumeMountain = latestDraft ? null : lastViewedMountain

  const resumeSummary = useMemo(() => {
    if (latestDraft) return `Draft updated ${formatRelativeTime(latestDraft.updatedAt)}`
    if (lastViewedMountain) return `Last viewed ${lastViewedMountain.name}`
    return 'No recent journey yet'
  }, [lastViewedMountain, latestDraft])

  return (
    <div className={`glass glass-highlight rounded-2xl p-3 w-48 flex flex-col gap-2.5 ${className}`.trim()}>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">Journey Hub</p>
          <p className="mt-1 text-[11px] text-slate-400 truncate">
            {activeTab === 'resume' ? resumeSummary : `${clampedProgress}/${challenge.target} this week`}
          </p>
        </div>
        <Compass size={14} className="text-sky-300 shrink-0" />
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <button
          onClick={() => setActiveTab('resume')}
          className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
            activeTab === 'resume'
              ? 'bg-sky-500/15 text-sky-200 border border-sky-400/20'
              : 'bg-slate-900/45 text-slate-400 border border-white/6 hover:bg-slate-800/60'
          }`}
        >
          Resume
        </button>
        <button
          onClick={() => setActiveTab('challenge')}
          className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
            activeTab === 'challenge'
              ? 'bg-violet-500/15 text-violet-200 border border-violet-400/20'
              : 'bg-slate-900/45 text-slate-400 border border-white/6 hover:bg-slate-800/60'
          }`}
        >
          Weekly
        </button>
      </div>

      <div className="rounded-2xl border border-white/6 bg-slate-900/35 p-2.5">
        {activeTab === 'resume' ? (
          <div className="flex flex-col gap-2">
            {latestDraft && (
              <button
                onClick={() => onResumeDraft(latestDraft.mountainId)}
                className="w-full text-left rounded-2xl border border-blue-500/20 bg-blue-500/10 hover:bg-blue-500/15 transition-colors p-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-xl bg-blue-500/15 text-blue-300">
                    <Route size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-300">Resume Draft</p>
                    <p className="mt-1 text-[13px] font-bold text-white truncate">{latestDraft.mountainName}</p>
                    <p className="mt-0.5 text-[10px] text-slate-400 truncate">{latestDraft.routeName || 'Expedition planner draft'}</p>
                    {buildDraftDetails(latestDraft) && (
                      <p className="mt-0.5 text-[10px] text-slate-500 truncate">{buildDraftDetails(latestDraft)}</p>
                    )}
                  </div>
                </div>
              </button>
            )}

            {primaryResumeMountain && (
              <button
                onClick={() => onOpenMountain(primaryResumeMountain)}
                className="w-full text-left rounded-2xl border border-white/8 bg-slate-900/50 hover:bg-slate-800/55 transition-colors p-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-xl bg-slate-800/80 text-slate-200">
                    <MountainIcon size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Last Viewed</p>
                    <p className="mt-1 text-[13px] font-bold text-white truncate">{primaryResumeMountain.name}</p>
                    <p className="mt-0.5 text-[10px] text-slate-400 truncate">{primaryResumeMountain.elevation.toLocaleString()} ft / {primaryResumeMountain.range}</p>
                  </div>
                </div>
              </button>
            )}

            {!canResume && (
              <div className="rounded-2xl border border-dashed border-white/8 bg-slate-900/30 px-3 py-4 text-center text-[11px] text-slate-500">
                Explore or save a draft to build your journey lane.
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">Weekly Challenge</p>
                <p className="mt-1 text-[13px] font-bold text-white leading-tight">{challenge.title}</p>
                <p className="mt-0.5 text-[10px] text-slate-400 line-clamp-2">{challenge.description}</p>
              </div>
              <div className={`shrink-0 rounded-2xl border p-1.5 ${isComplete ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20' : 'bg-violet-500/15 text-violet-300 border-violet-400/20'}`}>
                {isComplete ? <CheckCircle2 size={14} /> : <Target size={14} />}
              </div>
            </div>

            <div className="rounded-2xl border border-white/6 bg-slate-950/60 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Progress</p>
                <p className={`text-[13px] font-black ${isComplete ? 'text-emerald-300' : 'text-violet-300'}`}>{clampedProgress}/{challenge.target}</p>
              </div>
              <div className="mt-2 w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${isComplete ? 'bg-gradient-to-r from-emerald-500 to-cyan-400' : 'bg-gradient-to-r from-violet-500 to-blue-400'}`}
                  style={{ width: `${Math.max(8, completionRate * 100)}%` }}
                />
              </div>
            </div>

            <button
              onClick={onChallengeAction}
              className={`w-full rounded-2xl px-3 py-2 text-[12px] font-semibold transition-colors ${
                isComplete
                  ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/20 hover:bg-emerald-500/20'
                  : 'bg-slate-900/45 text-slate-100 border border-white/6 hover:bg-slate-800/60'
              }`}
            >
              {isComplete ? 'Challenge complete' : challenge.actionLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
