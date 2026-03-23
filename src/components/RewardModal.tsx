import { RewardEvent } from '../utils/rewardUtils'
import { Award, CheckCircle2, Crown, Mountain as MountainIcon, Sparkles, X } from 'lucide-react'

interface RewardModalProps {
  rewards: RewardEvent[]
  onClose: () => void
  onAction?: () => void
  actionLabel?: string
}

function getRewardIcon(kind: RewardEvent['kind']) {
  switch (kind) {
    case 'weekly_challenge_complete':
      return CheckCircle2
    case 'collection_complete':
      return Crown
    case 'new_highest_summit':
      return MountainIcon
    case 'new_continent':
      return Award
    default:
      return Sparkles
  }
}

function getToneClasses(tone: RewardEvent['tone']): string {
  switch (tone) {
    case 'emerald':
      return 'from-emerald-500/20 to-cyan-400/10 border-emerald-400/20 text-emerald-300'
    case 'violet':
      return 'from-violet-500/20 to-blue-400/10 border-violet-400/20 text-violet-300'
    case 'amber':
      return 'from-amber-500/20 to-orange-400/10 border-amber-400/20 text-amber-300'
    case 'sky':
      return 'from-sky-500/20 to-blue-400/10 border-sky-400/20 text-sky-300'
    default:
      return 'from-slate-500/20 to-slate-400/10 border-white/10 text-slate-200'
  }
}

export function RewardModal({ rewards, onClose, onAction, actionLabel = 'Keep climbing' }: RewardModalProps) {
  const primaryReward = rewards[0]
  if (!primaryReward) return null

  const PrimaryIcon = getRewardIcon(primaryReward.kind)

  return (
    <div className="absolute inset-0 z-[130] flex items-center justify-center glass-overlay p-3 sm:p-6 pointer-events-auto text-white">
      <div className="glass-heavy glass-highlight w-full max-w-lg rounded-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className={`p-5 sm:p-6 border-b border-white/6 bg-gradient-to-br ${getToneClasses(primaryReward.tone)}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-slate-950/40 border border-white/10">
                <PrimaryIcon size={22} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-white/70">Reward Unlocked</p>
                <h2 className="text-2xl font-black text-white mt-2">{primaryReward.title}</h2>
                <p className="text-sm text-white/80 mt-2">{primaryReward.description}</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-950/40 border border-white/10 text-white/70 hover:text-white hover:bg-slate-900/60 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 flex flex-col gap-3">
          {rewards.length > 1 && (
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Also Unlocked</p>
              {rewards.slice(1).map(reward => {
                const Icon = getRewardIcon(reward.kind)
                return (
                  <div key={reward.id} className="rounded-2xl border border-white/6 bg-slate-900/40 p-3 flex items-start gap-3">
                    <div className={`p-2 rounded-xl border bg-gradient-to-br ${getToneClasses(reward.tone)}`}>
                      <Icon size={14} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{reward.title}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{reward.description}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <div className="flex gap-3 mt-2">
            <button
              onClick={onClose}
              className="flex-1 rounded-2xl px-4 py-3 bg-slate-900/40 border border-white/6 text-slate-200 font-semibold hover:bg-slate-800/55 transition-colors"
            >
              Close
            </button>
            {onAction && (
              <button
                onClick={onAction}
                className="flex-1 rounded-2xl px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-colors"
              >
                {actionLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
