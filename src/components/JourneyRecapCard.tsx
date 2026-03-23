import { ProfileStats } from '../utils/profileStats'
import { WeeklyChallenge } from '../data/weeklyChallenges'
import { Compass, Mountain as MountainIcon, Share2, Trophy } from 'lucide-react'

interface JourneyRecapCardProps {
  stats: ProfileStats
  challenge: WeeklyChallenge
  challengeProgress: number
  featuredTitle?: {
    title: string
    detail: string
    mountainName: string
  } | null
}

export function JourneyRecapCard({ stats, challenge, challengeProgress, featuredTitle = null }: JourneyRecapCardProps) {
  const challengeComplete = challengeProgress >= challenge.target

  return (
    <div className="glass glass-highlight rounded-3xl p-5 sm:p-6 border border-white/8 overflow-visible">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-sky-300">Journey Recap</p>
          <h3 className="text-2xl font-black text-white mt-2">Your Climbing Snapshot</h3>
          <p className="text-sm text-slate-400 mt-2">A quick read on how your mountain story is building right now.</p>
        </div>
        <div className="p-3 rounded-2xl bg-sky-500/15 border border-sky-400/20 text-sky-300">
          <Share2 size={20} />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-slate-900/40 border border-white/6 p-4">
          <Trophy size={16} className="text-emerald-300" />
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500 mt-3">Summits</p>
          <p className="text-xl font-black text-white mt-1">{stats.completedCount}</p>
        </div>
        <div className="rounded-2xl bg-slate-900/40 border border-white/6 p-4">
          <MountainIcon size={16} className="text-blue-300" />
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500 mt-3">Highest</p>
          <p className="text-sm font-bold text-white mt-1">{stats.highestCompletedMountain?.name ?? 'Not yet'}</p>
        </div>
        <div className="rounded-2xl bg-slate-900/40 border border-white/6 p-4">
          <Compass size={16} className="text-violet-300" />
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500 mt-3">Continents</p>
          <p className="text-xl font-black text-white mt-1">{stats.completedContinentCount}</p>
        </div>
        <div className="rounded-2xl bg-slate-900/40 border border-white/6 p-4">
          <Trophy size={16} className={challengeComplete ? 'text-emerald-300' : 'text-amber-300'} />
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500 mt-3">Weekly Goal</p>
          <p className="text-sm font-bold text-white mt-1">{challengeProgress}/{challenge.target}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-white/6 bg-slate-900/40 p-4">
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Current Focus</p>
        <p className="text-white font-bold mt-2">{challenge.title}</p>
        <p className="text-sm text-slate-400 mt-1">{challenge.description}</p>
      </div>

      {featuredTitle && (
        <div className="mt-4 rounded-2xl border border-amber-400/22 bg-gradient-to-r from-amber-500/14 via-yellow-500/10 to-sky-500/12 px-4 py-3 shadow-[0_0_28px_rgba(251,191,36,0.18)]">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-300">Active Title</p>
          <p className="mt-1 text-base font-black text-white break-words">{featuredTitle.title}</p>
          <p className="mt-1 text-[11px] text-amber-100/80 break-words">{featuredTitle.detail} · {featuredTitle.mountainName}</p>
        </div>
      )}
    </div>
  )
}
