import { WeeklyChallenge } from '../data/weeklyChallenges'
import { CheckCircle2, Target } from 'lucide-react'

interface WeeklyChallengeCardProps {
  challenge: WeeklyChallenge
  progress: number
  onAction: () => void
  className?: string
}

export function WeeklyChallengeCard({ challenge, progress, onAction, className = '' }: WeeklyChallengeCardProps) {
  const clampedProgress = Math.min(progress, challenge.target)
  const completionRate = challenge.target > 0 ? clampedProgress / challenge.target : 0
  const isComplete = clampedProgress >= challenge.target

  return (
    <div className={`glass glass-highlight rounded-2xl p-4 flex flex-col gap-3 ${className}`.trim()}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-violet-300">Weekly Challenge</p>
          <p className="text-sm font-bold text-white mt-1">{challenge.title}</p>
          <p className="text-[11px] text-slate-400 mt-1">{challenge.description}</p>
        </div>
        <div className={`p-2 rounded-2xl border ${isComplete ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20' : 'bg-violet-500/15 text-violet-300 border-violet-400/20'}`}>
          {isComplete ? <CheckCircle2 size={16} /> : <Target size={16} />}
        </div>
      </div>

      <div className="rounded-2xl border border-white/6 bg-slate-900/40 p-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Progress</p>
          <p className={`text-sm font-black ${isComplete ? 'text-emerald-300' : 'text-violet-300'}`}>{clampedProgress}/{challenge.target}</p>
        </div>
        <div className="mt-3 w-full h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${isComplete ? 'bg-gradient-to-r from-emerald-500 to-cyan-400' : 'bg-gradient-to-r from-violet-500 to-blue-400'}`}
            style={{ width: `${Math.max(8, completionRate * 100)}%` }}
          />
        </div>
      </div>

      <button
        onClick={onAction}
        className={`w-full rounded-2xl px-3 py-2.5 text-sm font-semibold transition-colors ${
          isComplete
            ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/20 hover:bg-emerald-500/20'
            : 'bg-slate-900/45 text-slate-100 border border-white/6 hover:bg-slate-800/60'
        }`}
      >
        {isComplete ? 'Challenge complete' : challenge.actionLabel}
      </button>
    </div>
  )
}
