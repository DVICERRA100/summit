import { CheckCircle2, Compass, Layers3, Mountain as MountainIcon, Star, X } from 'lucide-react'
import { SummitCollection } from '../data/collections'
import { Mountain } from '../data/mountains'
import { CollectionProgress } from '../utils/collectionUtils'

interface SetDetailPanelProps {
  collection: SummitCollection
  mountains: Mountain[]
  progress: CollectionProgress
  completedIds: Set<string>
  favoriteIds: Set<string>
  onClose: () => void
  onOpenMountain: (mountain: Mountain) => void
}

export function SetDetailPanel({
  collection,
  mountains,
  progress,
  completedIds,
  favoriteIds,
  onClose,
  onOpenMountain,
}: SetDetailPanelProps) {
  const orderedMountains = [...mountains].sort((a, b) => {
    const completedDelta = Number(completedIds.has(a.id)) - Number(completedIds.has(b.id))
    if (completedDelta !== 0) return completedDelta
    return b.elevation - a.elevation
  })

  const nextMountain = orderedMountains.find(mountain => !completedIds.has(mountain.id)) ?? null

  return (
    <div className="absolute inset-0 z-[115] flex items-center justify-center glass-overlay p-0 sm:p-6 pointer-events-auto text-white">
      <div className="glass-heavy w-full sm:max-w-4xl h-full sm:h-auto sm:max-h-[88vh] rounded-none sm:rounded-3xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="p-4 sm:p-6 pt-10 sm:pt-6 border-b border-white/[0.06] flex justify-between items-start gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-violet-300">
              <Layers3 size={14} />
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">Set Guide</p>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-2">{collection.name}</h2>
            <p className="text-sm text-slate-400 mt-2 max-w-2xl">{collection.description}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 glass-btn rounded-full text-slate-400 hover:text-white shrink-0"
            aria-label="Close set guide"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-900/50 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-4">
            <div className="glass rounded-2xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">Progress</p>
                  <p className="mt-2 text-3xl font-black text-white">
                    {progress.completedCount}
                    <span className="text-slate-500 text-lg ml-2">/ {progress.totalCount}</span>
                  </p>
                  <p className="text-sm text-slate-400 mt-1">Summits completed in this set</p>
                </div>
                <div className="p-3 rounded-2xl bg-violet-500/15 text-violet-300 border border-violet-400/20">
                  <Compass size={22} />
                </div>
              </div>
              <div className="mt-4 w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 via-sky-400 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(8, progress.completionRate * 100)}%` }}
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-900/40 border border-white/6 p-3">
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.16em]">Remaining</p>
                  <p className="text-white font-bold mt-1">{progress.remainingCount} peaks</p>
                </div>
                <div className="rounded-xl bg-slate-900/40 border border-white/6 p-3">
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.16em]">Completion</p>
                  <p className="text-white font-bold mt-1">{Math.round(progress.completionRate * 100)}%</p>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-4">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-300">Next Objective</p>
              {nextMountain ? (
                <button
                  onClick={() => onOpenMountain(nextMountain)}
                  className="mt-4 w-full text-left rounded-2xl border border-emerald-400/18 bg-emerald-500/10 hover:bg-emerald-500/15 transition-colors p-4"
                >
                  <p className="text-sm font-bold text-white">{nextMountain.name}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{nextMountain.elevation.toLocaleString()} ft / {nextMountain.range}</p>
                  <p className="text-[10px] text-emerald-200/80 mt-3">Open summit details</p>
                </button>
              ) : (
                <div className="mt-4 rounded-2xl border border-emerald-400/18 bg-emerald-500/10 p-4">
                  <div className="flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 size={16} />
                    <p className="text-sm font-bold">Set complete</p>
                  </div>
                  <p className="text-[11px] text-emerald-200/80 mt-2">Every mountain in this collection has been logged.</p>
                </div>
              )}
            </div>
          </div>

          <div className="glass rounded-2xl p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-300">Set Timeline</p>
                <p className="text-sm text-slate-500 mt-1">Completed mountains stay pinned first so the route through the set is easy to read.</p>
              </div>
              <div className="rounded-full border border-white/8 bg-slate-900/45 px-3 py-1.5 text-[10px] font-black text-slate-300">
                {mountains.length} mountains
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {orderedMountains.map((mountain, index) => {
                const isCompleted = completedIds.has(mountain.id)
                const isFavorite = favoriteIds.has(mountain.id)

                return (
                  <button
                    key={`${collection.id}-${mountain.id}`}
                    onClick={() => onOpenMountain(mountain)}
                    className={`w-full text-left rounded-2xl border px-4 py-3 transition-colors ${
                      isCompleted
                        ? 'border-emerald-400/16 bg-emerald-500/8 hover:bg-emerald-500/12'
                        : 'border-white/6 bg-slate-900/40 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-black ${
                        isCompleted
                          ? 'border-emerald-400/18 bg-emerald-500/14 text-emerald-200'
                          : 'border-slate-700 bg-slate-900/70 text-slate-300'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <p className="text-sm font-bold text-white truncate">{mountain.name}</p>
                          {isFavorite && <Star size={12} className="text-amber-400 fill-current shrink-0" />}
                          {isCompleted && <CheckCircle2 size={12} className="text-emerald-300 shrink-0" />}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                          <span>{mountain.elevation.toLocaleString()} ft</span>
                          <span>{mountain.range}</span>
                          <span>{mountain.continent}</span>
                        </div>
                        <p className="mt-2 text-[11px] text-slate-400 leading-relaxed line-clamp-2">{mountain.description}</p>
                      </div>
                      <div className="shrink-0 rounded-xl border border-white/6 bg-slate-950/50 p-2 text-slate-300">
                        <MountainIcon size={14} />
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
