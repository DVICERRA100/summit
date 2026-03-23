import { Mountain } from '../data/mountains'
import { ExpeditionDraftSummary } from '../utils/expeditionStorage'
import { Mountain as MountainIcon, Compass, Route, ChevronRight } from 'lucide-react'

interface ContinueJourneyCardProps {
  lastViewedMountain: Mountain | null
  latestDraft: ExpeditionDraftSummary | null
  onOpenMountain: (mountain: Mountain) => void
  onResumeDraft: (mountainId: string) => void
  className?: string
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

  const weeks = Math.round(days / 7)
  return `${weeks}w ago`
}

function buildDraftDetails(latestDraft: ExpeditionDraftSummary): string {
  const parts: string[] = []
  if (latestDraft.routeName) parts.push('Route ready')
  if (latestDraft.itineraryDays > 0) parts.push(`${latestDraft.itineraryDays} days`)
  if (latestDraft.totalGearCount > 0) parts.push(`${latestDraft.checkedGearCount}/${latestDraft.totalGearCount} gear`)
  if (latestDraft.permitCount > 0) parts.push(`${latestDraft.permitCount} permits`)
  return parts.join(' / ')
}

export function ContinueJourneyCard({ lastViewedMountain, latestDraft, onOpenMountain, onResumeDraft, className = '' }: ContinueJourneyCardProps) {
  if (!lastViewedMountain && !latestDraft) return null

  return (
    <div className={`glass glass-highlight p-4 rounded-2xl w-72 flex flex-col gap-3 ${className}`.trim()}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">Continue Journey</p>
          <p className="text-sm text-slate-300 mt-1">Pick up where you left off.</p>
        </div>
        <Compass size={16} className="text-blue-300" />
      </div>

      {latestDraft && (
        <button
          onClick={() => onResumeDraft(latestDraft.mountainId)}
          className="w-full text-left rounded-2xl border border-blue-500/20 bg-blue-500/10 hover:bg-blue-500/15 transition-colors p-3"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-blue-500/15 text-blue-300">
              <Route size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-300">Resume Draft</p>
              <p className="text-sm font-bold text-white truncate mt-1">{latestDraft.mountainName}</p>
              <p className="text-[11px] text-slate-400 truncate mt-1">
                {latestDraft.routeName ? latestDraft.routeName : 'Expedition planner draft'}
              </p>
              {buildDraftDetails(latestDraft) && (
                <p className="text-[10px] text-slate-500 truncate mt-1">{buildDraftDetails(latestDraft)}</p>
              )}
              <p className="text-[10px] text-slate-500 mt-1">Updated {formatRelativeTime(latestDraft.updatedAt)}</p>
            </div>
            <ChevronRight size={16} className="text-slate-500 flex-shrink-0 mt-1" />
          </div>
        </button>
      )}

      {lastViewedMountain && (
        <button
          onClick={() => onOpenMountain(lastViewedMountain)}
          className="w-full text-left rounded-2xl border border-white/8 bg-slate-900/35 hover:bg-slate-800/45 transition-colors p-3"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-slate-800/80 text-slate-200">
              <MountainIcon size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Last Viewed</p>
              <p className="text-sm font-bold text-white truncate mt-1">{lastViewedMountain.name}</p>
              <p className="text-[11px] text-slate-400 truncate mt-1">
                {lastViewedMountain.elevation.toLocaleString()} ft · {lastViewedMountain.range}
              </p>
            </div>
            <ChevronRight size={16} className="text-slate-500 flex-shrink-0 mt-1" />
          </div>
        </button>
      )}
    </div>
  )
}
