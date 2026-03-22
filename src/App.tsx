import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { CameraControls, Environment } from '@react-three/drei'
import { Vector3 } from 'three'
import { Globe } from './components/Globe'
import { Plus, Minus, X, Mountain as MountainIcon, Filter, Trophy, ChevronRight, Crown } from 'lucide-react'
import { MOUNTAINS, Mountain } from './data/mountains'
import { latLngToVector3 } from './utils/math'
import { LeaderboardCard } from './components/LeaderboardCard'
import { GLOBAL_LEADERBOARDS, getMountainLeaderboard } from './data/leaderboards'

// Elevation tier color mapping (matches Marker.tsx)
function getElevationTierStyle(elevation: number) {
  if (elevation >= 26000) return { dot: 'bg-violet-500', text: 'text-violet-400', border: 'border-violet-500/30', bgActive: 'bg-violet-500/15' }
  if (elevation >= 20000) return { dot: 'bg-rose-500',   text: 'text-rose-400',   border: 'border-rose-500/30',   bgActive: 'bg-rose-500/15' }
  if (elevation >= 14000) return { dot: 'bg-amber-500',  text: 'text-amber-400',  border: 'border-amber-500/30',  bgActive: 'bg-amber-500/15' }
  if (elevation >= 12000) return { dot: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-500/30', bgActive: 'bg-orange-500/15' }
  if (elevation >= 10000) return { dot: 'bg-emerald-500',text: 'text-emerald-400',border: 'border-emerald-500/30',bgActive: 'bg-emerald-500/15' }
  return                         { dot: 'bg-sky-500',    text: 'text-sky-400',    border: 'border-sky-500/30',    bgActive: 'bg-sky-500/15' }
}

function CameraRig({ selectedMountain }: { selectedMountain: Mountain | null }) {
  const controlsRef = useRef<CameraControls>(null)
  const isDragging = useRef(false)
  
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.mouseButtons.right = 0
      controlsRef.current.mouseButtons.middle = 0
      controlsRef.current.touches.two = 0
      controlsRef.current.touches.three = 0
    }
  }, [])

  useFrame((_, delta) => {
    if (controlsRef.current) {
      if (selectedMountain) {
        const GLOBE_RADIUS = 5
        const GLOBE_ROTATION = Math.PI / 2
        const Y_AXIS = new Vector3(0, 1, 0)

        const surfacePoint = latLngToVector3(selectedMountain.lat, selectedMountain.lng, GLOBE_RADIUS)
        surfacePoint.applyAxisAngle(Y_AXIS, GLOBE_ROTATION)
        
        const cameraPos = surfacePoint.clone().normalize().multiplyScalar(GLOBE_RADIUS + 7.5)
        
        controlsRef.current.setLookAt(
          cameraPos.x, cameraPos.y, cameraPos.z,
          surfacePoint.x, surfacePoint.y, surfacePoint.z,
          true
        )
      } else if (!isDragging.current) {
        controlsRef.current.setTarget(0, 0, 0, true)
        controlsRef.current.azimuthAngle -= delta * 0.05
      }
    }
  })

  return (
    <CameraControls 
      ref={controlsRef} 
      minDistance={6} 
      maxDistance={30} 
      onStart={() => { isDragging.current = true }}
      onEnd={() => { isDragging.current = false }}
    />
  )
}

// Load/save completed peaks from localStorage
function loadCompleted(): Set<string> {
  try {
    const data = localStorage.getItem('summit-completed')
    return data ? new Set(JSON.parse(data)) : new Set()
  } catch { return new Set() }
}
function saveCompleted(ids: Set<string>) {
  localStorage.setItem('summit-completed', JSON.stringify([...ids]))
}

export default function App() {
  const [polygonDetail, setPolygonDetail] = useState(100)
  const [elevationRange, setElevationRange] = useState<{ min: number; max: number | null }>({ min: 0, max: null })
  const [selectedMountain, setSelectedMountain] = useState<Mountain | null>(null)
  const [completedIds, setCompletedIds] = useState<Set<string>>(loadCompleted)
  const [showTracker, setShowTracker] = useState(false)
  const [cloudOpacity, setCloudOpacity] = useState(0.2)
  const [cloudDensity, setCloudDensity] = useState(2.0)
  
  const [isSimplified, setIsSimplified] = useState(false)
  const [isBlended, setIsBlended] = useState(false)
  const [isSmoothShaded, setIsSmoothShaded] = useState(false)
  
  // Leaderboard States
  const [showGlobalLeaderboard, setShowGlobalLeaderboard] = useState(false)
  const [globalCategory, setGlobalCategory] = useState<keyof typeof GLOBAL_LEADERBOARDS>('most_summits')
  const [mountainRankCategory, setMountainRankCategory] = useState<'fkt' | 'most_ascents'>('fkt')

  const increaseDetail = () => setPolygonDetail(p => Math.min(p + 5, 150))
  const decreaseDetail = () => setPolygonDetail(p => Math.max(p - 5, 40))

  const visibleMountains = MOUNTAINS.filter(m => {
    if (m.elevation < elevationRange.min) return false
    if (elevationRange.max !== null && m.elevation >= elevationRange.max) return false
    return true
  })

  const toggleCompleted = useCallback((id: string) => {
    setCompletedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      saveCompleted(next)
      return next
    })
  }, [])

  const completionCount = completedIds.size
  const totalCount = MOUNTAINS.length

  const groupedMountains = useMemo(() => {
    const groups: Record<string, Mountain[]> = {}
    MOUNTAINS.forEach(m => {
      if (!groups[m.continent]) groups[m.continent] = []
      groups[m.continent].push(m)
    })
    
    const order = ['Asia', 'North America', 'South America', 'Europe', 'Africa', 'Oceania', 'Antarctica']
    return order
      .filter(c => groups[c])
      .map(continent => ({ name: continent, peaks: groups[continent] }))
  }, [])

  return (
    <div className="w-full h-full relative bg-slate-950 text-slate-100 overflow-hidden font-sans">
      
      {/* 3D Canvas Context */}
      <Canvas camera={{ position: [0, 0, typeof window !== 'undefined' && window.innerWidth < 768 ? 30 : 15], fov: 45 }}>
        <color attach="background" args={['#020617']} />
        
        <ambientLight intensity={0.2} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} color="#fff1e8" />
        <directionalLight position={[-10, 5, -5]} intensity={0.5} color="#e0f2fe" />
        
        <Globe 
          polygonDetail={polygonDetail} 
          selectedMountain={selectedMountain}
          mountains={visibleMountains}
          completedIds={completedIds}
          cloudOpacity={cloudOpacity}
          cloudDensity={cloudDensity}
          onMountainSelect={setSelectedMountain}
          isSimplified={isSimplified}
          isBlended={isBlended}
          isSmoothShaded={isSmoothShaded}
        />
        
        <CameraRig selectedMountain={selectedMountain} />
        <Environment preset="night" />
      </Canvas>

      {/* 2D UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-4 sm:p-6 flex justify-between items-start pointer-events-none z-10">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-md">SUMMIT</h1>
          <p className="text-[10px] sm:text-sm text-slate-400 font-medium tracking-wide">Mountaineering Explorer</p>
          {/* Progress bar */}
          <div className="mt-2 flex items-center gap-2 sm:gap-3">
            <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full transition-all duration-500"
                style={{ width: `${(completionCount / totalCount) * 100}%` }}
              />
            </div>
            <span className="text-xs text-slate-500 font-mono">{completionCount}/{totalCount}</span>
          </div>
        </div>

        {/* Right Action Panel */}
        <div className="flex flex-col gap-2 sm:gap-4 items-end pointer-events-auto">
          
          <div className="flex flex-col sm:flex-row gap-2">
            {/* Global Leaderboard Toggle */}
            <button
              onClick={() => setShowGlobalLeaderboard(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/50 shadow-xl font-semibold text-sm hover:bg-amber-500/30 transition-colors"
            >
              <Crown size={18} className="drop-shadow-sm" />
              Global Rankings
            </button>

            {/* Badge Tracker Toggle */}
            <button
              onClick={() => setShowTracker(!showTracker)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border shadow-xl font-semibold text-sm transition-colors ${
                showTracker 
                  ? 'bg-blue-600/30 text-blue-300 border-blue-500/50' 
                  : 'bg-slate-900/80 backdrop-blur-md text-slate-300 border-slate-700 hover:bg-slate-800/80'
              }`}
            >
              <Trophy size={16} />
              Badges
              <ChevronRight size={14} className={`transition-transform ${showTracker ? 'rotate-90' : ''}`} />
            </button>
          </div>

          {/* Atmospheric Controls */}
          <div className="hidden sm:flex flex-col gap-2 bg-slate-900/80 backdrop-blur-md p-4 rounded-2xl border border-slate-700 shadow-xl w-48">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Atmosphere
            </p>
            
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                <span>Opacity</span>
                <span>{(cloudOpacity * 100).toFixed(0)}%</span>
              </div>
              <input 
                type="range" min="0" max="1" step="0.01" value={cloudOpacity}
                onChange={(e) => setCloudOpacity(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div className="flex flex-col gap-1 mt-1">
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                <span>Density</span>
                <span>{cloudDensity.toFixed(1)}</span>
              </div>
              <input 
                type="range" min="0.5" max="8" step="0.1" value={cloudDensity}
                onChange={(e) => setCloudDensity(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          </div>

          {/* Polygon Controls */}
          <div className="hidden sm:flex flex-col items-center gap-2 bg-slate-900/80 backdrop-blur-md p-4 rounded-2xl border border-slate-700 shadow-xl w-48">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Terrain Detail</p>
            <div className="flex items-center gap-4">
              <button 
                onClick={decreaseDetail}
                disabled={polygonDetail <= 40}
                className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-white"
              >
                <Minus size={20} />
              </button>
              <div className="w-8 text-center font-mono text-xl font-bold">
                {polygonDetail}
              </div>
              <button 
                onClick={increaseDetail}
                disabled={polygonDetail >= 150}
                className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-white"
              >
                <Plus size={20} />
              </button>
            </div>
            
            <button
              onClick={() => setIsSimplified(!isSimplified)}
              className={`w-full mt-2 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border ${
                isSimplified 
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' 
                  : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-300'
              }`}
            >
              {isSimplified ? 'Simplified Map' : 'Standard Map'}
            </button>
            <button
              onClick={() => setIsBlended(!isBlended)}
              className={`w-full mt-2 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border ${
                isBlended 
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' 
                  : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-300'
              }`}
            >
              {isBlended ? 'Blended Colors' : 'Flat Colors'}
            </button>
            <button
              onClick={() => setIsSmoothShaded(!isSmoothShaded)}
              className={`w-full mt-2 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border ${
                isSmoothShaded 
                  ? 'bg-violet-500/20 text-violet-400 border-violet-500/50' 
                  : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-300'
              }`}
            >
              {isSmoothShaded ? 'Smooth Shading' : 'Flat Shading'}
            </button>
          </div>

          {/* Elevation Range Filter */}
          <div className="hidden sm:flex flex-col gap-2 bg-slate-900/80 backdrop-blur-md p-4 rounded-2xl border border-slate-700 shadow-xl w-48">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-2">
              <Filter size={12} />
              Elevation Range
            </p>
            <div className="flex flex-col gap-1">
              {[
                { label: 'All Peaks', min: 0, max: null },
                { label: '10k - 12k', min: 10000, max: 12000 },
                { label: '12k - 14k', min: 12000, max: 14000 },
                { label: '14k - 20k', min: 14000, max: 20000 },
                { label: '20k - 26k', min: 20000, max: 26000 },
                { label: '26k+ (8000ers)', min: 26000, max: null },
              ].map(range => (
                <button
                  key={range.label}
                  onClick={() => setElevationRange({ min: range.min, max: range.max })}
                  className={`text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    elevationRange.min === range.min && elevationRange.max === range.max
                      ? 'bg-blue-600/20 text-blue-400 outline outline-1 outline-blue-500/50' 
                      : 'hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
          
        </div>

      </div>

      {/* Badge Tracker Modal */}
      {showTracker && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-6 pointer-events-auto">
          <div className="bg-slate-900 w-full max-w-2xl max-h-[90vh] sm:max-h-[85vh] rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-700 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-4 sm:p-6 border-b border-slate-800 flex justify-between items-center bg-gradient-to-r from-slate-900 to-slate-800">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-amber-500/20 rounded-xl">
                  <Trophy size={24} className="text-amber-400" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-white">Peak Collection</h2>
                  <p className="text-xs text-slate-500 font-mono">{completionCount} summits out of {totalCount} total peaks</p>
                </div>
              </div>
              <button 
                onClick={() => setShowTracker(false)}
                className="p-2 bg-slate-800/80 border border-slate-700 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-900/50">
              {/* Elevation Legend */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4 mb-6 bg-slate-800/40 p-3 rounded-2xl border border-slate-700/50">
                {[
                  { label: '26k+', color: 'bg-violet-500' },
                  { label: '20k+', color: 'bg-rose-500' },
                  { label: '14k+', color: 'bg-amber-500' },
                  { label: '12k+', color: 'bg-orange-500' },
                  { label: '10k+', color: 'bg-emerald-500' },
                  { label: '<10k', color: 'bg-sky-500' },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${item.color} shadow-sm`} />
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</span>
                  </div>
                ))}
              </div>

              {/* Grouped Badge Sections */}
              <div className="flex flex-col gap-10">
                {groupedMountains.map((section) => (
                  <div key={section.name} className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700/50">
                        {section.name}
                      </h4>
                      <div className="h-px bg-slate-800/80 flex-1" />
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                      {section.peaks.map(mountain => {
                        const isCompleted = completedIds.has(mountain.id)
                        const tier = getElevationTierStyle(mountain.elevation)

                        return (
                          <button
                            key={mountain.id}
                            onClick={() => toggleCompleted(mountain.id)}
                            className={`
                              relative group aspect-square rounded-2xl border flex flex-col items-center justify-center p-3 transition-all hover:scale-105 active:scale-95
                              ${isCompleted 
                                ? `${tier.bgActive} ${tier.border} ${tier.text} shadow-lg shadow-black/20` 
                                : 'bg-slate-800/30 border-slate-700/50 text-slate-600 hover:border-slate-500/50 grayscale opacity-40 hover:grayscale-0 hover:opacity-100'
                              }
                            `}
                          >
                            {mountain.badgeUrl ? (
                              <div className="w-full h-full relative flex items-center justify-center">
                                <img 
                                  src={mountain.badgeUrl} 
                                  alt={mountain.name} 
                                  className={`w-full h-full object-contain drop-shadow-xl ${isCompleted ? '' : ''}`} 
                                />
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-2">
                                <div className={`p-2 rounded-xl ${isCompleted ? 'bg-slate-900/50' : ''}`}>
                                  <MountainIcon size={24} className={isCompleted ? 'drop-shadow-sm' : ''} />
                                </div>
                                <span className="text-[10px] font-black leading-tight text-center w-full px-1 truncate line-clamp-2">
                                  {mountain.name.replace(/^Mount\s|^Mt\.?\s/i, '')}
                                </span>
                              </div>
                            )}
                            
                            {isCompleted && (
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg border-2 border-slate-900 ring-1 ring-emerald-500/50">
                                <span className="text-[10px] text-white font-black">✓</span>
                              </div>
                            )}

                            {/* Tooltip */}
                            <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all pointer-events-none bg-slate-800 text-white text-[10px] p-2 rounded-xl shadow-2xl z-50 border border-slate-600 w-32 text-center -translate-y-2 group-hover:translate-y-0">
                              <div className="font-black truncate">{mountain.name}</div>
                              <div className={`font-mono font-bold mt-0.5 ${tier.text}`}>{mountain.elevation.toLocaleString()} ft</div>
                              <div className="text-slate-500 text-[9px] mt-0.5">{mountain.range}</div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Mountain Detail Panel */}
      {selectedMountain && (
        <div className="absolute bottom-0 sm:bottom-6 left-0 sm:left-1/2 sm:-translate-x-1/2 w-full sm:w-auto pointer-events-auto flex flex-col items-center animate-in fade-in slide-in-from-bottom-5 duration-300 z-40">
          <div className="bg-slate-900/95 sm:bg-slate-900/90 backdrop-blur-lg border-t sm:border border-slate-700 p-5 sm:p-6 rounded-t-3xl sm:rounded-3xl shadow-2xl max-w-md w-full flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div className="flex gap-3 sm:gap-4">
                {selectedMountain.badgeUrl ? (
                  <div className="w-16 h-16 bg-slate-800/50 rounded-2xl p-1 border border-slate-700/50 flex-shrink-0 shadow-lg scale-110 -mt-2">
                    <img src={selectedMountain.badgeUrl} alt="Badge" className="w-full h-full object-contain drop-shadow-md" />
                  </div>
                ) : (
                  <div className="p-3 bg-blue-500/20 rounded-2xl border border-blue-500/30 flex-shrink-0">
                    <MountainIcon className="text-blue-500" size={24} />
                  </div>
                )}
                <div>
                  <h2 className="text-2xl font-black text-white leading-tight">
                    {selectedMountain.name}
                  </h2>
                  <p className="text-blue-400 font-mono font-bold mt-1">{selectedMountain.elevation.toLocaleString()} ft</p>
                  <p className="text-slate-500 text-xs mt-0.5 tracking-wide uppercase font-semibold">{selectedMountain.range}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedMountain(null)}
                className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition"
              >
                <X size={20} />
              </button>
            </div>
            
            <p className="text-slate-300 text-sm leading-relaxed">
              {selectedMountain.description}
            </p>

            {/* Mountain-Specific Leaderboard */}
            <div className="mt-4 pt-4 border-t border-slate-700/60">
              <div className="flex bg-slate-900/50 rounded-lg p-1 mb-3 border border-slate-700/50 shadow-inner">
                <button 
                  onClick={() => setMountainRankCategory('fkt')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${mountainRankCategory === 'fkt' ? 'bg-slate-700 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Speed Records (FKT)
                </button>
                <button 
                  onClick={() => setMountainRankCategory('most_ascents')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${mountainRankCategory === 'most_ascents' ? 'bg-slate-700 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Most Ascents
                </button>
              </div>
              
              <LeaderboardCard 
                title={mountainRankCategory === 'fkt' ? 'Fastest Known Times' : 'Lifetime Ascents'}
                entries={getMountainLeaderboard(selectedMountain.id, mountainRankCategory)}
                valueLabel={mountainRankCategory === 'fkt' ? 'Time' : 'Ascents'}
              />
            </div>

            <div className="flex gap-3 mt-4">
              <button 
                onClick={() => toggleCompleted(selectedMountain.id)}
                className={`flex-1 font-bold py-3 rounded-xl shadow-lg transition-all hover:scale-[1.02] ${
                  completedIds.has(selectedMountain.id)
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/50'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                }`}
              >
                {completedIds.has(selectedMountain.id) ? '✓ Summited' : 'Mark as Summited'}
              </button>
              <button className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-900/50 transition-all hover:scale-[1.02]">
                Plan Expedition
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Hall of Fame Modal */}
      {showGlobalLeaderboard && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-6 pointer-events-auto text-white">
          <div className="bg-slate-900 w-full sm:max-w-4xl h-full sm:h-auto sm:max-h-[85vh] rounded-none sm:rounded-3xl shadow-2xl border border-slate-700 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-4 sm:p-6 pt-10 sm:pt-6 border-b border-slate-800 flex justify-between items-center bg-gradient-to-r from-slate-900 to-slate-800">
              <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 sm:gap-3">
                <Crown size={24} className="text-amber-400 drop-shadow-md" /> 
                Global Hall of Fame
              </h2>
              <button 
                onClick={() => setShowGlobalLeaderboard(false)}
                className="p-2 bg-slate-800/80 border border-slate-700 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="flex flex-col sm:flex-row flex-1 overflow-hidden">
              {/* Sidebar Tabs */}
              <div className="w-full sm:w-64 bg-slate-900/50 border-b sm:border-b-0 sm:border-r border-slate-800 p-2 sm:p-4 flex flex-row sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto shrink-0 [&::-webkit-scrollbar]:hidden">
                 {Object.entries(GLOBAL_LEADERBOARDS).map(([key, data]) => (
                   <button 
                     key={key}
                     onClick={() => setGlobalCategory(key as any)}
                     className={`whitespace-nowrap sm:whitespace-normal text-left px-4 py-2 sm:p-3.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex-shrink-0 ${globalCategory === key ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50 scale-105' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
                   >
                     {data.title}
                   </button>
                 ))}
              </div>
              
              {/* Content Main */}
              <div className="flex-1 p-4 sm:p-8 bg-slate-900 overflow-y-auto">
                <div className="max-w-xl mx-auto">
                  <LeaderboardCard 
                    title={GLOBAL_LEADERBOARDS[globalCategory].title}
                    description={GLOBAL_LEADERBOARDS[globalCategory].description}
                    entries={GLOBAL_LEADERBOARDS[globalCategory].entries}
                    valueLabel={['most_summits', 'winter_8000'].includes(globalCategory) ? 'Summits' : (globalCategory === 'endurance' ? 'Elevation' : 'Time')}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
