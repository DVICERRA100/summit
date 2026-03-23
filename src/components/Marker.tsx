import { useFrame } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'
import { Mountain } from '../data/mountains'
import { Group, Vector3 } from 'three'
import { Flag, Mountain as MountainIcon, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

interface MarkerProps {
  mountains: Mountain[]
  mountain: Mountain
  position: Vector3
  surfacePos: Vector3
  onClick: (mountains: Mountain[]) => void
  onGroupCollapse?: () => void
  isSelected: boolean
  isCompleted: boolean
  selectedMountainId?: string | null
  isTemporarilyHidden?: boolean
  isGroupActive?: boolean
  isCollectionHighlighted?: boolean
}

interface LineHandle {
  material: {
    opacity: number
  }
}

function getElevationColor(elevation: number): { bg: string; text: string; ring: string; line: string } {
  if (elevation >= 26000) return { bg: 'bg-violet-500', text: 'text-violet-400', ring: 'border-violet-400/40', line: '#a78bfa' }
  if (elevation >= 20000) return { bg: 'bg-rose-500', text: 'text-rose-400', ring: 'border-rose-400/40', line: '#fb7185' }
  if (elevation >= 14000) return { bg: 'bg-amber-500', text: 'text-amber-400', ring: 'border-amber-400/40', line: '#fbbf24' }
  if (elevation >= 12000) return { bg: 'bg-orange-500', text: 'text-orange-400', ring: 'border-orange-400/40', line: '#fb923c' }
  if (elevation >= 10000) return { bg: 'bg-emerald-500', text: 'text-emerald-400', ring: 'border-emerald-400/40', line: '#34d399' }
  return { bg: 'bg-sky-500', text: 'text-sky-400', ring: 'border-sky-400/40', line: '#38bdf8' }
}

function getGroupLabel(mountains: Mountain[]): string {
  if (mountains.length === 1) return mountains[0].name
  if (mountains.length === 2) return `${mountains[0].name} + ${mountains[1].name}`
  return `${mountains[0].name}, ${mountains[1].name} +${mountains.length - 2} more`
}

export function Marker({ mountains, mountain, position, surfacePos, onClick, onGroupCollapse, isSelected, isCompleted, selectedMountainId, isTemporarilyHidden = false, isGroupActive = false, isCollectionHighlighted = false }: MarkerProps) {
  const colors = getElevationColor(mountain.elevation)
  const groupRef = useRef<Group>(null)
  const htmlRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<LineHandle | null>(null)
  const isGrouped = mountains.length > 1
  const groupLabel = getGroupLabel(mountains)
  const selectedMountain = useMemo(
    () => selectedMountainId ? mountains.find(item => item.id === selectedMountainId) ?? null : null,
    [mountains, selectedMountainId]
  )
  const label = isGrouped && isSelected && selectedMountain ? selectedMountain.name : groupLabel
  const [isExpanded, setIsExpanded] = useState(false)
  const hasHighAltitudeGlow = mountain.elevation >= 20000
  const baseLineOpacity = isCollectionHighlighted
    ? 0.85
    : isSelected
      ? (hasHighAltitudeGlow ? 0.8 : 0.55)
      : (hasHighAltitudeGlow ? 0.6 : 0.35)
  const iconSize = isSelected ? 30 : 24
  const splitIconSize = isSelected ? 30 : 24

  const vPos = useMemo(() => new Vector3(), [])
  const vCam = useMemo(() => new Vector3(), [])
  const visibleSplitIcons = useMemo(() => mountains.slice(0, 5), [mountains])
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    if (isExpanded && !isGroupActive) {
      setIsExpanded(false)
    }
  }, [isExpanded, isGroupActive])

  useFrame(({ camera }) => {
    if (!groupRef.current || !htmlRef.current) return

    if (isTemporarilyHidden) {
      htmlRef.current.style.opacity = '0'
      htmlRef.current.style.pointerEvents = 'none'
      if (lineRef.current) lineRef.current.material.opacity = 0
      if (labelRef.current) labelRef.current.style.opacity = '0'
      return
    }

    groupRef.current.getWorldPosition(vPos)
    vPos.normalize()
    vCam.copy(camera.position).normalize()

    const dot = vPos.dot(vCam)

    if (dot > 0.15) {
      htmlRef.current.style.opacity = '1'
      htmlRef.current.style.pointerEvents = 'auto'
      if (lineRef.current) lineRef.current.material.opacity = baseLineOpacity
    } else if (dot < -0.05) {
      htmlRef.current.style.opacity = '0'
      htmlRef.current.style.pointerEvents = 'none'
      if (lineRef.current) lineRef.current.material.opacity = 0
    } else {
      const opacity = (dot + 0.05) / 0.2
      htmlRef.current.style.opacity = opacity.toString()
      htmlRef.current.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none'
      if (lineRef.current) {
        lineRef.current.material.opacity = opacity * baseLineOpacity
      }
    }

    if (labelRef.current) {
      const cameraDistance = camera.position.length()
      const contextVisible = isSelected || isExpanded || isCollectionHighlighted || cameraDistance < 10.5
      const nextOpacity = isExpanded ? 0 : (contextVisible || isHovered ? 1 : 0)
      labelRef.current.style.opacity = nextOpacity.toString()
    }
  })

  function handleGroupClick() {
    if (!isGrouped) {
      onClick(mountains)
      return
    }

    setIsExpanded(expanded => {
      const nextExpanded = !expanded
      if (nextExpanded) onClick(mountains)
      return nextExpanded
    })
  }

  function handleChildClick(clickedMountain: Mountain) {
    setIsExpanded(false)
    onClick([clickedMountain])
  }

  function handleCollapse(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation()
    setIsExpanded(false)
    onGroupCollapse?.()
  }

  return (
    <group>
      <Line
        ref={(value) => {
          lineRef.current = value ? { material: value.material as { opacity: number } } : null
        }}
        points={[surfacePos.toArray(), position.toArray()]}
        color={colors.line}
        lineWidth={isCollectionHighlighted ? 2.2 : isSelected ? (hasHighAltitudeGlow ? 2.4 : 1.8) : (hasHighAltitudeGlow ? 1.6 : 1)}
        transparent
        opacity={isTemporarilyHidden ? 0 : baseLineOpacity}
      />
      <group ref={groupRef} position={position}>
        <Html center zIndexRange={[10, 0]}>
          <div
            ref={htmlRef}
            className="transition-opacity duration-150"
            style={{ opacity: isTemporarilyHidden ? 0 : 1, pointerEvents: isTemporarilyHidden ? 'none' : 'auto' }}
          >
            <div className="relative h-0 w-0">
              <div className="absolute left-1/2 top-1/2" style={{ transform: 'translate(-50%, -50%)' }}>
                <div className={`summit-marker-shell group relative flex flex-col items-center transition-transform ${isSelected ? 'scale-[1.6] is-selected' : ''}`}>
                  <div
                    ref={labelRef}
                    className={`summit-marker-label absolute bottom-full mb-2 transition-opacity bg-slate-900/90 text-white font-bold rounded-md shadow-lg whitespace-nowrap backdrop-blur-sm border border-slate-700 pointer-events-none ${
                    isSelected
                      ? 'opacity-100 text-sm px-4 py-2'
                      : 'text-xs px-3 py-1.5'
                  } ${
                    isExpanded ? 'opacity-0' : ''
                  }`}
                  >
                    {label}
                  </div>

                  <div className="relative">
                    {isGrouped && (
                      <button
                        type="button"
                        onClick={handleCollapse}
                        className="absolute inset-0 flex items-center justify-center transition-all duration-200"
                        style={{
                          transform: isExpanded ? 'translate(0, 0) scale(0.85)' : 'translate(0, 0) scale(0.3)',
                          opacity: isExpanded ? 1 : 0,
                          pointerEvents: isExpanded ? 'auto' : 'none',
                          zIndex: 30,
                        }}
                      >
                        <div className="p-1.5 rounded-full bg-slate-950/95 text-slate-100 border border-slate-600 shadow-lg hover:bg-slate-800/95 transition-colors">
                          <X size={14} />
                        </div>
                      </button>
                    )}

                    {isGrouped && visibleSplitIcons.map((item, index) => {
                      const angle = (-Math.PI / 2) + (index * (Math.PI * 2 / visibleSplitIcons.length))
                      const distance = isExpanded ? 74 + Math.max(0, visibleSplitIcons.length - 3) * 7 : 0
                      const x = Math.cos(angle) * distance
                      const y = Math.sin(angle) * distance
                      const itemColors = getElevationColor(item.elevation)
                      const itemCompleted = item.id === mountain.id ? isCompleted : false

                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={(event) => {
                            event.stopPropagation()
                            handleChildClick(item)
                          }}
                          className="absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out"
                          style={{
                            transform: `translate(${x}px, ${y}px) scale(${isExpanded ? 1.08 : 0.5})`,
                            opacity: isExpanded ? 1 : 0,
                            zIndex: Math.max(0, 10 - index),
                            pointerEvents: isExpanded ? 'auto' : 'none',
                          }}
                        >
                          <div className="relative flex items-center justify-center">
                            <div className="summit-marker-label absolute bottom-full mb-2 px-3 py-1 rounded-full bg-slate-950/95 border border-slate-600 text-[11px] font-black text-white whitespace-nowrap shadow-lg">
                              {item.name}
                            </div>
                            <div
                              className={`
                                summit-fanout-chip p-3 rounded-full shadow-lg backdrop-blur-md border transition-all duration-200 relative
                                bg-slate-800/90 ${itemColors.text} hover:bg-slate-700/90 ${itemColors.ring}
                              `}
                              style={{
                                boxShadow: item.elevation >= 20000
                                  ? `0 0 18px ${itemColors.line}66, 0 0 30px ${itemColors.line}33`
                                  : undefined,
                              }}
                            >
                              {itemCompleted ? (
                                <Flag size={splitIconSize} className="fill-current text-white drop-shadow" />
                              ) : (
                                <MountainIcon size={splitIconSize} className="opacity-90 drop-shadow" />
                              )}
                            </div>
                          </div>
                        </button>
                      )
                    })}

                    <button
                      type="button"
                      onClick={handleGroupClick}
                      onMouseEnter={() => setIsHovered(true)}
                      onMouseLeave={() => setIsHovered(false)}
                      className={`
                        summit-marker-core p-2 rounded-full shadow-lg backdrop-blur-md border transition-all duration-300 relative hover:scale-110
                        ${isSelected
                          ? `${colors.bg} text-white border-white/30`
                          : `bg-slate-800/80 ${colors.text} hover:bg-slate-700/80 ${colors.ring}`
                        }
                      `}
                      style={{
                        transform: isExpanded ? 'scale(0.45)' : 'scale(1)',
                        opacity: isExpanded ? 0 : 1,
                        pointerEvents: isExpanded ? 'none' : 'auto',
                        boxShadow: hasHighAltitudeGlow
                          ? `0 0 22px ${colors.line}66, 0 0 38px ${colors.line}33`
                          : undefined,
                      }}
                    >
                      <span
                        className={`pointer-events-none absolute inset-[-6px] rounded-full border transition-opacity duration-300 ${
                          isSelected ? 'opacity-100 border-white/18 summit-marker-pulse' : 'opacity-0 border-transparent'
                        }`}
                      />
                      {isCompleted ? (
                        <Flag size={iconSize} className="fill-current text-white drop-shadow" />
                      ) : (
                        <MountainIcon size={iconSize} className="opacity-80 drop-shadow" />
                      )}

                      {isGrouped && (
                        <div
                          className="absolute -bottom-2 -right-2 min-w-6 h-6 px-1.5 rounded-full bg-slate-950/95 border border-slate-600 text-[11px] font-black text-white flex items-center justify-center shadow-md transition-all duration-200"
                          style={{ opacity: isExpanded ? 0 : 1, transform: isExpanded ? 'scale(0.7)' : 'scale(1)' }}
                        >
                          {mountains.length}
                        </div>
                      )}

                      {isCompleted && (
                        <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full flex items-center justify-center border border-emerald-300 shadow-sm">
                          <span className="text-[8px] text-white font-black">✓</span>
                        </div>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Html>
      </group>
    </group>
  )
}
