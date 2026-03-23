import { Mountain } from '../data/mountains'
import { ProfileStats } from '../utils/profileStats'
import { CollectionProgress } from '../utils/collectionUtils'
import { RewardEvent } from '../utils/rewardUtils'
import { X, Trophy, Mountain as MountainIcon, Compass } from 'lucide-react'

export interface CompletionCelebration {
  mountain: Mountain
  stats: ProfileStats
  collectionHighlights: CollectionProgress[]
  isNewHighest: boolean
  isNewContinent: boolean
  rewards: RewardEvent[]
}

interface CompletionToastProps {
  celebration: CompletionCelebration
  onClose: () => void
}

function getRewardToneClasses(tone: RewardEvent['tone']): string {
  switch (tone) {
    case 'emerald':
      return 'bg-emerald-500/15 border-emerald-400/20 text-emerald-300'
    case 'violet':
      return 'bg-violet-500/15 border-violet-400/20 text-violet-300'
    case 'amber':
      return 'bg-amber-500/15 border-amber-400/20 text-amber-300'
    case 'sky':
      return 'bg-sky-500/15 border-sky-400/20 text-sky-300'
    default:
      return 'bg-slate-500/15 border-slate-400/20 text-slate-200'
  }
}

export function CompletionToast({ celebration, onClose }: CompletionToastProps) {
  return (
    <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-[120] pointer-events-auto w-[calc(100%-2rem)] sm:w-96 animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="glass-heavy glass-highlight rounded-3xl p-4 sm:p-5 border border-emerald-400/15 shadow-2xl shadow-emerald-950/30">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
              <Trophy size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-300">Summit Logged</p>
              <p className="text-lg font-black text-white mt-1">{celebration.mountain.name}</p>
              <p className="text-sm text-slate-400 mt-1">{celebration.mountain.elevation.toLocaleString()} ft · {celebration.mountain.range}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-900/70 border border-white/8 text-slate-400 hover:text-white hover:bg-slate-800/90 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="rounded-2xl bg-slate-900/40 border border-white/6 p-3">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Total</p>
            <p className="text-white font-black mt-1">{celebration.stats.completedCount}</p>
          </div>
          <div className="rounded-2xl bg-slate-900/40 border border-white/6 p-3">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Continents</p>
            <p className="text-white font-black mt-1">{celebration.stats.completedContinentCount}</p>
          </div>
          <div className="rounded-2xl bg-slate-900/40 border border-white/6 p-3">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Elevation</p>
            <p className="text-white font-black mt-1">{Math.round(celebration.stats.totalCompletedElevation / 1000)}k</p>
          </div>
        </div>

        {(celebration.isNewHighest || celebration.isNewContinent) && (
          <div className="flex flex-wrap gap-2 mt-4">
            {celebration.isNewHighest && (
              <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 bg-blue-500/15 border border-blue-400/20 text-blue-300 text-xs font-bold">
                <MountainIcon size={12} />
                New Highest Summit
              </div>
            )}
            {celebration.isNewContinent && (
              <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 bg-violet-500/15 border border-violet-400/20 text-violet-300 text-xs font-bold">
                <Compass size={12} />
                New Continent Logged
              </div>
            )}
          </div>
        )}

        {celebration.rewards.length > 0 && (
          <div className="mt-4 flex flex-col gap-2">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Rewards Unlocked</p>
            {celebration.rewards.slice(0, 3).map(reward => (
              <div key={reward.id} className={`rounded-2xl border p-3 ${getRewardToneClasses(reward.tone)}`}>
                <p className="text-sm font-bold text-white">{reward.title}</p>
                <p className="text-[11px] mt-1 text-slate-300">{reward.description}</p>
              </div>
            ))}
          </div>
        )}

        {celebration.collectionHighlights.length > 0 && (
          <div className="mt-4 flex flex-col gap-2">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Collection Progress</p>
            {celebration.collectionHighlights.map(progress => (
              <div key={progress.collection.id} className="rounded-2xl bg-slate-900/40 border border-white/6 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-white">{progress.collection.name}</p>
                  <p className="text-xs font-black text-emerald-300">{progress.completedCount}/{progress.totalCount}</p>
                </div>
                <div className="mt-2 w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-blue-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(8, progress.completionRate * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
