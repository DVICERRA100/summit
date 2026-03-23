import { Mountain } from '../data/mountains'
import { MountainJournalEntry } from '../utils/profileStorage'
import { BookOpen, Clock3, Mountain as MountainIcon, X } from 'lucide-react'

interface JournalHistoryPanelProps {
  entries: Array<MountainJournalEntry & { mountain: Mountain | null }>
  onClose: () => void
  onOpenMountain: (mountain: Mountain) => void
}

export function JournalHistoryPanel({ entries, onClose, onOpenMountain }: JournalHistoryPanelProps) {
  return (
    <div className="absolute inset-0 z-[112] flex items-center justify-center glass-overlay p-0 sm:p-6 pointer-events-auto text-white">
      <div className="glass-heavy w-full sm:max-w-4xl h-full sm:h-auto sm:max-h-[88vh] rounded-none sm:rounded-3xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="p-4 sm:p-6 pt-10 sm:pt-6 border-b border-white/[0.06] flex justify-between items-center">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-300">Climb Memories</p>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">Journal History</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 glass-btn rounded-full text-slate-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-900/50">
          {entries.length > 0 ? (
            <div className="relative pl-4 sm:pl-6">
              <div className="absolute left-1.5 sm:left-2 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-400/40 via-sky-400/20 to-transparent" />
              <div className="flex flex-col gap-4">
                {entries.map(entry => (
                  <div key={entry.id} className="relative">
                    <div className="absolute -left-[0.05rem] sm:-left-[0.15rem] top-5 h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.5)]" />
                    <div className="rounded-3xl border border-white/6 bg-slate-900/40 p-4 sm:p-5">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">{entry.climbedOn}</p>
                          <h3 className="text-lg font-black text-white mt-2">
                            {entry.mountain?.name ?? 'Unknown summit'}
                          </h3>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/80 px-2.5 py-1">
                              <MountainIcon size={12} />
                              {entry.routeName || 'Route notes'}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/80 px-2.5 py-1">
                              <Clock3 size={12} />
                              Difficulty {entry.difficultyRating}/5
                            </span>
                          </div>
                        </div>

                        {entry.mountain && (
                          <button
                            onClick={() => onOpenMountain(entry.mountain as Mountain)}
                            className="rounded-2xl px-3 py-2 bg-sky-500/15 border border-sky-400/20 text-sky-200 text-sm font-semibold hover:bg-sky-500/20 transition-colors"
                          >
                            Open mountain
                          </button>
                        )}
                      </div>

                      {entry.photoUrl && (
                        <div className="mt-4 overflow-hidden rounded-2xl border border-white/6 bg-slate-950/45">
                          <img
                            src={entry.photoUrl}
                            alt={`${entry.mountain?.name ?? 'Summit'} memory`}
                            className="max-h-80 w-full object-cover"
                          />
                        </div>
                      )}

                      {entry.notes ? (
                        <p className="mt-4 text-sm text-slate-300 leading-relaxed">{entry.notes}</p>
                      ) : (
                        <p className="mt-4 text-sm text-slate-500 italic">No notes saved for this climb.</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full rounded-3xl border border-dashed border-white/8 bg-slate-900/30 px-6 py-12 text-center flex flex-col items-center justify-center">
              <div className="p-3 rounded-2xl bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
                <BookOpen size={22} />
              </div>
              <p className="text-lg font-black text-white mt-4">No climb memories yet</p>
              <p className="text-sm text-slate-500 mt-2 max-w-sm">
                Save journal entries from mountain detail and your climbing history will build into a timeline here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
