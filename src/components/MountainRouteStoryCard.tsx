import { useMemo, useState } from 'react'
import { AlertTriangle, BookMarked, ChevronDown, Compass, Route as RouteIcon } from 'lucide-react'
import { Mountain } from '../data/mountains'
import { getRoutesForMountain } from '../data/expeditionData'
import { MountainJournalEntry } from '../utils/profileStorage'
import { Route } from '../types/expedition'

interface MountainRouteStoryCardProps {
  mountain: Mountain
  entries: MountainJournalEntry[]
  onOpenPlanner: () => void
}

function getDifficultyTone(difficulty: Route['difficulty']) {
  switch (difficulty) {
    case 'Extreme':
      return 'text-rose-300 border-rose-400/20 bg-rose-500/10'
    case 'Difficult':
      return 'text-amber-300 border-amber-400/20 bg-amber-500/10'
    case 'Moderate':
      return 'text-emerald-300 border-emerald-400/20 bg-emerald-500/10'
    default:
      return 'text-sky-300 border-sky-400/20 bg-sky-500/10'
  }
}

function buildStoryPrompt(mountain: Mountain, route: Route, entries: MountainJournalEntry[]) {
  if (entries.length > 0) {
    const latestEntry = entries[0]
    return latestEntry.routeName
      ? `Your latest story on ${mountain.name} ran through ${latestEntry.routeName}. Compare it against ${route.name} for your next push.`
      : `You already have climb notes on ${mountain.name}. Use ${route.name} as the baseline to sharpen your next attempt.`
  }

  return `${route.name} gives you the clearest starting point for ${mountain.name}, with ${route.estimatedTime.toLowerCase()} and ${route.difficulty.toLowerCase()} terrain.`
}

export function MountainRouteStoryCard({ mountain, entries, onOpenPlanner }: MountainRouteStoryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const routes = useMemo(
    () => getRoutesForMountain(mountain.id, mountain.name, mountain.lat, mountain.lng, mountain.elevation),
    [mountain]
  )
  const primaryRoute = routes[0]
  const hazards = primaryRoute.waypoints.filter(waypoint => waypoint.type === 'hazard')
  const camps = primaryRoute.waypoints.filter(waypoint => waypoint.type === 'camp')
  const latestRouteEntry = entries.find(entry => entry.routeName.trim().length > 0) ?? null
  const storyPrompt = buildStoryPrompt(mountain, primaryRoute, entries)

  return (
    <div className="mt-4 pt-4 border-t border-slate-700/60">
      <div className="rounded-[1.4rem] border border-white/6 bg-slate-900/30 overflow-hidden">
        <button
          type="button"
          onClick={() => setIsExpanded(expanded => !expanded)}
          className="w-full px-4 py-3 text-left transition-colors hover:bg-slate-800/30"
          aria-expanded={isExpanded}
          aria-label={isExpanded ? 'Collapse route story' : 'Expand route story'}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <RouteIcon size={16} className="text-cyan-300 shrink-0" />
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-300">Route and Story</p>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${getDifficultyTone(primaryRoute.difficulty)}`}>
                  {primaryRoute.difficulty}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {primaryRoute.name} · {primaryRoute.estimatedTime} · {primaryRoute.elevationGain}
              </p>
              {!isExpanded && (
                <p className="text-[12px] text-slate-300 mt-2 line-clamp-2">
                  {storyPrompt}
                </p>
              )}
            </div>
            <ChevronDown
              size={16}
              className={`mt-0.5 shrink-0 text-slate-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            />
          </div>
        </button>

        {isExpanded && (
          <div className="px-4 pb-4 pt-1 border-t border-white/6">
            <div className="mt-3 rounded-2xl border border-white/6 bg-slate-950/45 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white">{primaryRoute.name}</p>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{primaryRoute.description}</p>
                </div>
                <div className={`rounded-full border px-2.5 py-1 text-[10px] font-black ${getDifficultyTone(primaryRoute.difficulty)}`}>
                  {primaryRoute.difficulty}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-xl border border-white/6 bg-slate-900/40 px-3 py-2.5">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Distance</p>
                  <p className="mt-1 text-sm font-bold text-white">{primaryRoute.distance}</p>
                </div>
                <div className="rounded-xl border border-white/6 bg-slate-900/40 px-3 py-2.5">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Gain</p>
                  <p className="mt-1 text-sm font-bold text-white">{primaryRoute.elevationGain}</p>
                </div>
                <div className="rounded-xl border border-white/6 bg-slate-900/40 px-3 py-2.5">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Time</p>
                  <p className="mt-1 text-sm font-bold text-white">{primaryRoute.estimatedTime}</p>
                </div>
                <div className="rounded-xl border border-white/6 bg-slate-900/40 px-3 py-2.5">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">Waypoints</p>
                  <p className="mt-1 text-sm font-bold text-white">{primaryRoute.waypoints.length}</p>
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] gap-3">
              <div className="rounded-2xl border border-white/6 bg-slate-900/35 p-4">
                <div className="flex items-center gap-2 text-slate-200">
                  <Compass size={14} className="text-sky-300" />
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-300">Route Flow</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {primaryRoute.waypoints.slice(0, 6).map(waypoint => (
                    <span
                      key={`${primaryRoute.id}-${waypoint.name}`}
                      className="inline-flex rounded-full border border-white/6 bg-slate-950/55 px-2.5 py-1 text-[10px] font-semibold text-slate-200"
                    >
                      {waypoint.name}
                    </span>
                  ))}
                </div>
                {camps.length > 0 && (
                  <p className="mt-3 text-[11px] text-slate-400">
                    {camps.length} camp stop{camps.length === 1 ? '' : 's'} shape the push through this line.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-white/6 bg-slate-900/35 p-4">
                <div className="flex items-center gap-2 text-slate-200">
                  <AlertTriangle size={14} className="text-amber-300" />
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-300">Crux Notes</p>
                </div>
                {hazards.length > 0 ? (
                  <div className="mt-3 flex flex-col gap-2">
                    {hazards.map(hazard => (
                      <div key={`${primaryRoute.id}-${hazard.name}`} className="rounded-xl border border-amber-400/14 bg-amber-500/8 px-3 py-2">
                        <p className="text-sm font-bold text-white">{hazard.name}</p>
                        <p className="text-[11px] text-amber-100/75 mt-1">{hazard.elevation.toLocaleString()} ft</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
                    No named hazards are mapped yet, so use the route description and planner notes to build the risk picture.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-white/6 bg-slate-900/35 p-4">
              <div className="flex items-center gap-2 text-slate-200">
                <BookMarked size={14} className="text-emerald-300" />
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-300">Story Prompt</p>
              </div>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">{storyPrompt}</p>
              {latestRouteEntry && (
                <div className="mt-3 rounded-xl border border-emerald-400/14 bg-emerald-500/8 px-3 py-2.5">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-emerald-300">Latest Logged Route</p>
                  <p className="mt-1 text-sm font-bold text-white">{latestRouteEntry.routeName}</p>
                  <p className="mt-1 text-[11px] text-slate-400">Difficulty {latestRouteEntry.difficultyRating}/5 · {latestRouteEntry.climbedOn}</p>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="text-[11px] text-slate-500">
                {routes.length > 1 ? `${routes.length} routes available for planning.` : 'Planner is ready for route, itinerary, and hazard notes.'}
              </div>
              <button
                onClick={onOpenPlanner}
                className="rounded-2xl border border-cyan-400/20 bg-cyan-500/12 px-3 py-2 text-[11px] font-bold text-cyan-200 transition-colors hover:bg-cyan-500/18"
              >
                Open Expedition Planner
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
