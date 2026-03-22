import { useFrame } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'
import { Mountain } from '../data/mountains'
import { Vector3, Group } from 'three'
import { Mountain as MountainIcon, Flag } from 'lucide-react'
import { useRef, useMemo } from 'react'

interface MarkerProps {
  mountain: Mountain
  position: Vector3
  surfacePos: Vector3
  onClick: (mountain: Mountain) => void
  isSelected: boolean
  isCompleted: boolean
}

// Elevation-based color tiers
function getElevationColor(elevation: number): { bg: string; text: string; ring: string } {
  if (elevation >= 26000) return { bg: 'bg-violet-500',  text: 'text-violet-400', ring: 'border-violet-400/40' }
  if (elevation >= 20000) return { bg: 'bg-rose-500',    text: 'text-rose-400',   ring: 'border-rose-400/40' }
  if (elevation >= 14000) return { bg: 'bg-amber-500',   text: 'text-amber-400',  ring: 'border-amber-400/40' }
  if (elevation >= 12000) return { bg: 'bg-orange-500',  text: 'text-orange-400', ring: 'border-orange-400/40' }
  if (elevation >= 10000) return { bg: 'bg-emerald-500', text: 'text-emerald-400',ring: 'border-emerald-400/40' }
  return                         { bg: 'bg-sky-500',     text: 'text-sky-400',    ring: 'border-sky-400/40' }
}

export function Marker({ mountain, position, surfacePos, onClick, isSelected, isCompleted }: MarkerProps) {
  const colors = getElevationColor(mountain.elevation)
  const groupRef = useRef<Group>(null)
  const htmlRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<any>(null)
  
  // Re-use vector objects to prevent memory allocation in the render loop
  const vPos = useMemo(() => new Vector3(), [])
  const vCam = useMemo(() => new Vector3(), [])

  // Math-based occlusion check: extremely fast compared to raycasting.
  // We simply check if the point is on the back or front half of the globe relative to the camera.
  useFrame(({ camera }) => {
    if (!groupRef.current || !htmlRef.current) return
    
    groupRef.current.getWorldPosition(vPos)
    vPos.normalize() // Direction from center of globe to marker
    
    vCam.copy(camera.position).normalize() // Direction from center of globe to camera
    
    const dot = vPos.dot(vCam)
    
    // dot > 0 means same side, dot < 0 means opposite side
    if (dot > 0.15) {
      htmlRef.current.style.opacity = '1'
      htmlRef.current.style.pointerEvents = 'auto'
      if (lineRef.current) lineRef.current.material.opacity = 0.35
    } else if (dot < -0.05) {
      htmlRef.current.style.opacity = '0'
      htmlRef.current.style.pointerEvents = 'none'
      if (lineRef.current) lineRef.current.material.opacity = 0
    } else {
      // Smooth fade region at the horizon
      const opacity = (dot + 0.05) / 0.2
      htmlRef.current.style.opacity = opacity.toString()
      htmlRef.current.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none'
      if (lineRef.current) lineRef.current.material.opacity = opacity * 0.35
    }
  })

  return (
    <group>
      <Line 
        ref={lineRef} 
        points={[surfacePos.toArray(), position.toArray()]} 
        color="#94a3b8" 
        lineWidth={1} 
        transparent 
        opacity={0.35} 
      />
      <group ref={groupRef} position={position}>
        <Html center zIndexRange={[10, 0]}>
          <div 
            ref={htmlRef}
            className="transition-opacity duration-75"
            style={{ opacity: 1, pointerEvents: 'auto' }}
          >
            <div 
              onClick={() => onClick(mountain)}
              className={`group cursor-pointer flex flex-col items-center transition-transform hover:scale-110 ${isSelected ? 'scale-125' : ''}`}
            >
            {/* Label that appears on hover */}
            <div className={`opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900/90 text-white text-xs font-bold px-3 py-1.5 rounded-md shadow-lg mb-1 whitespace-nowrap backdrop-blur-sm border border-slate-700 pointer-events-none transform translate-y-2 group-hover:translate-y-0`}>
              {mountain.name}
            </div>
            
            {/* Pin Icon — color-coded by elevation */}
            <div className={`
              p-1.5 rounded-full shadow-lg backdrop-blur-md border transition-colors relative
              ${isSelected 
                ? `${colors.bg} text-white border-white/30` 
                : `bg-slate-800/80 ${colors.text} hover:bg-slate-700/80 ${colors.ring}`
              }
            `}>
              {isCompleted ? (
                <Flag size={18} className="fill-current text-white drop-shadow" />
              ) : (
                <MountainIcon size={18} className="opacity-80 drop-shadow" />
              )}
              {/* Completed checkmark overlay */}
              {isCompleted && (
                <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full flex items-center justify-center border border-emerald-300 shadow-sm">
                  <span className="text-[8px] text-white font-black">✓</span>
                </div>
              )}
              </div>
            </div>
          </div>
        </Html>
      </group>
    </group>
  )
}
