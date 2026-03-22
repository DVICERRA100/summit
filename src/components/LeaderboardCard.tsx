import { LeaderboardEntry } from '../data/leaderboards'
import { Trophy, Medal, CheckCircle2 } from 'lucide-react'

interface Props {
  title: string
  description?: string
  entries: LeaderboardEntry[]
  valueLabel?: string
}

export function LeaderboardCard({ title, description, entries, valueLabel = 'Score' }: Props) {
  return (
    <div className="bg-slate-800/80 rounded-2xl border border-slate-700/80 overflow-hidden shadow-xl backdrop-blur-md flex flex-col">
      {/* Header */}
      <div className="bg-slate-800/80 border-b border-slate-700/80 p-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Trophy size={16} className="text-amber-400" />
          {title}
        </h3>
        {description && (
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">{description}</p>
        )}
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-[30px_1fr_80px] gap-3 px-4 py-2 bg-slate-800/40 text-[10px] uppercase tracking-wider font-bold text-slate-500 border-b border-slate-700/50">
        <span className="text-center">#</span>
        <span>Climber</span>
        <span className="text-right">{valueLabel}</span>
      </div>

      {/* Entries */}
      <div className="divide-y divide-slate-700/50 flex-1 overflow-y-auto max-h-[240px] custom-scrollbar">
        {entries.map((entry, idx) => {
          // Ranking styling
          let rankColor = "text-slate-500"
          if (idx === 0) rankColor = "text-amber-400"
          if (idx === 1) rankColor = "text-slate-300"
          if (idx === 2) rankColor = "text-amber-600"

          return (
            <div key={entry.id} className="grid grid-cols-[30px_1fr_80px] gap-3 items-center px-4 py-2.5 hover:bg-slate-700/30 transition-colors">
              {/* Rank */}
              <div className={`font-black text-sm flex justify-center items-center ${rankColor}`}>
                {idx < 3 ? <Medal size={16} /> : <span className="text-xs">{idx + 1}</span>}
              </div>

              {/* Climber Info */}
              <div className="flex items-center gap-3 min-w-0">
                <img 
                  src={entry.avatar} 
                  alt={entry.name}
                  className="w-8 h-8 rounded-full border border-slate-600 shadow-sm"
                />
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-200 text-sm truncate">{entry.name}</span>
                    {entry.verified && <CheckCircle2 size={12} className="text-blue-400 shrink-0" />}
                  </div>
                  <div className="flex items-center gap-1.5 opacity-80">
                    <img 
                      src={`https://flagcdn.com/w20/${entry.countryCode.toLowerCase()}.png`}
                      alt={entry.country}
                      className="w-3 h-2 rounded-[1px] shadow-sm"
                    />
                    <span className="text-[10px] text-slate-400 truncate">{entry.country}</span>
                  </div>
                </div>
              </div>

              {/* Score/Value */}
              <div className="text-right font-mono text-xs font-semibold text-emerald-400 truncate">
                {entry.value}
              </div>
            </div>
          )
        })}
        {entries.length === 0 && (
          <div className="p-6 text-center text-xs text-slate-500">
            No records found for this category.
          </div>
        )}
      </div>
    </div>
  )
}
