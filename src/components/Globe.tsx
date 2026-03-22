import { useRef, useMemo, Suspense } from 'react'
import { createNoise2D, createNoise3D } from 'simplex-noise'
import { useFrame } from '@react-three/fiber'
import { Group, Mesh, IcosahedronGeometry, CanvasTexture, Float32BufferAttribute } from 'three'
import { Mountain } from '../data/mountains'
import { latLngToVector3 } from '../utils/math'
import { Marker } from './Marker'
import { useTexture } from '@react-three/drei'

interface GlobeProps {
  polygonDetail: number;
  selectedMountain: Mountain | null;
  mountains: Mountain[];
  completedIds: Set<string>;
  cloudOpacity: number;
  cloudDensity: number;
  onMountainSelect: (mountain: Mountain) => void;
  isSimplified?: boolean;
  isBlended?: boolean;
  isSmoothShaded?: boolean;
}


function GlobalClouds({ opacity, density }: { opacity: number, density: number }) {
  const layersRef = useRef<Group>(null)
  const noise = useMemo(() => createNoise2D(), [])
  const noise3D = useMemo(() => createNoise3D(), [])

  // Procedurally generate the seamless cloud texture based on the density setting
  const cloudTexture = useMemo(() => {
    const width = 1024
    const height = 512
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    const imgData = ctx.createImageData(width, height)
    const data = imgData.data
    
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        const u = x / width
        const v = y / height
        const theta = u * Math.PI * 2
        const phi = v * Math.PI
        const MathSinPhi = Math.sin(phi)
        const sx = MathSinPhi * Math.cos(theta)
        const sy = Math.cos(phi)
        const sz = MathSinPhi * Math.sin(theta)
        
        let n = 0
        let amp = 0.5
        let freq = density // Dynamic density/frequency
        for (let i = 0; i < 4; i++) {
          n += noise3D(sx * freq, sy * freq, sz * freq) * amp
          amp *= 0.5
          freq *= 2
        }
        
        n = n * 0.5 + 0.5
        let alpha = 0
        const threshold = 0.35
        if (n > threshold) alpha = (n - threshold) / (1 - threshold)
        alpha = Math.pow(alpha, 1.2) * 255
        
        const idx = (y * width + x) * 4
        data[idx] = 255; data[idx + 1] = 255; data[idx + 2] = 255; data[idx + 3] = alpha
      }
    }
    ctx.putImageData(imgData, 0, 0)
    return new CanvasTexture(canvas)
  }, [density, noise3D])
  
  // Initialize 3 layers with tight proximity and lower speeds
  const layerData = useMemo(() => [
    { radius: 5.15, speedMult: 0.04, opacityMult: 1.0,  seed: Math.random() * 100 },
    { radius: 5.19, speedMult: 0.03, opacityMult: 0.6,  seed: Math.random() * 100 },
    { radius: 5.23, speedMult: 0.02, opacityMult: 0.3,  seed: Math.random() * 100 },
  ], [])
  
  useFrame(({ clock }) => {
    if (!layersRef.current) return
    const t = clock.getElapsedTime()
    
    layersRef.current.children.forEach((child, i) => {
      const data = layerData[i]
      const driftX = noise(t * 0.02, data.seed) * 0.1
      const driftY = noise(t * 0.015, data.seed + 10) * 0.4 
      const driftZ = noise(t * 0.02, data.seed + 20) * 0.1
      
      child.rotation.x += driftX * data.speedMult
      child.rotation.y += (0.2 + driftY) * data.speedMult 
      child.rotation.z += driftZ * data.speedMult
    })
  })

  return (
    <group ref={layersRef}>
      {layerData.map((data, i) => (
        <mesh key={i}>
          <sphereGeometry args={[data.radius, 64, 64]} />
          <meshStandardMaterial 
            map={cloudTexture}
            transparent={true}
            opacity={opacity * data.opacityMult}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

// Pre-defined realistic color palette composed of averaged earth biomes
const EARTH_PALETTE = [
  { r: 0.05, g: 0.12, b: 0.25 }, // Deep Ocean
  { r: 0.15, g: 0.30, b: 0.45 }, // Coastal/Shallow Ocean
  { r: 0.16, g: 0.28, b: 0.15 }, // Forest/Dark Green
  { r: 0.38, g: 0.45, b: 0.25 }, // Grassland/Light Green
  { r: 0.76, g: 0.65, b: 0.45 }, // Desert/Sand
  { r: 0.45, g: 0.42, b: 0.38 }, // Rock/Tundra
  { r: 0.90, g: 0.90, b: 0.92 }, // Snow/Ice
]

// Inner globe component
function GlobeMesh({ polygonDetail, selectedMountain, mountains, completedIds, cloudOpacity, cloudDensity, onMountainSelect, isSimplified, isBlended, isSmoothShaded }: GlobeProps) {
  const earthRef = useRef<Mesh>(null)
  const groupRef = useRef<Group>(null)

  const GLOBE_RADIUS = 5

  // Load real Earth color texture AND topology map
  const [colorMap, bumpMap] = useTexture([
    'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
    'https://unpkg.com/three-globe/example/img/earth-topology.png'
  ])


  // Cache the Blue Marble pixel data ONCE for face color sampling
  // Applying the identical blur filter here ensures the face colors mirror the smoothed terrain shapes
  // Cache the Blue Marble pixel data ONCE for face color sampling
  // Applying the identical blur filter here ensures the face colors mirror the smoothed terrain shapes
  const colorPixelData = useMemo(() => {
    const img = colorMap.image as HTMLImageElement
    if (!img) return null
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    const w = img.naturalWidth || img.width || 1024
    const h = img.naturalHeight || img.height || 512
    canvas.width = w
    canvas.height = h
    ctx.filter = 'blur(3px)'
    ctx.drawImage(img, 0, 0, w, h)
    return { data: ctx.getImageData(0, 0, w, h), w, h }
  }, [colorMap])

  // Pre-calculate a full-resolution posterized texture map for sharp coastlines in blended mode
  const paletteTexture = useMemo(() => {
    if (!colorMap || !colorMap.image) return colorMap
    const img = colorMap.image as HTMLImageElement
    const canvas = document.createElement('canvas')
    const w = canvas.width = img.naturalWidth || 1024
    const h = canvas.height = img.naturalHeight || 512
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0, w, h)
    
    // Process pixel by pixel to snap to palette
    const imgData = ctx.getImageData(0, 0, w, h)
    for (let i = 0; i < imgData.data.length; i += 4) {
      let r = imgData.data[i] / 255
      let g = imgData.data[i + 1] / 255
      let b = imgData.data[i + 2] / 255
      let minDist = Infinity
      let bestR = r, bestG = g, bestB = b
      for (let j = 0; j < EARTH_PALETTE.length; j++) {
         const p = EARTH_PALETTE[j]
         const dist = (r-p.r)*(r-p.r) + (g-p.g)*(g-p.g) + (b-p.b)*(b-p.b)
         if (dist < minDist) { minDist=dist; bestR=p.r; bestG=p.g; bestB=p.b }
      }
      imgData.data[i] = bestR * 255
      imgData.data[i + 1] = bestG * 255
      imgData.data[i + 2] = bestB * 255
    }
    ctx.putImageData(imgData, 0, 0)
    return new CanvasTexture(canvas)
  }, [colorMap])

  // Build geometry: sample the real photo at each face center for a single solid color per polygon
  const earthGeometry = useMemo(() => {
    const geo = new IcosahedronGeometry(GLOBE_RADIUS, Math.floor(polygonDetail))

    if (!colorPixelData) return geo

    const { data: imgData, w, h } = colorPixelData
    const uvAttr = geo.attributes.uv
    const posAttr = geo.attributes.position

    const colors = new Float32Array(posAttr.count * 3)

    if (!isBlended) {
      // Process 3 vertices at a time to apply chunky flat colors
      for (let i = 0; i < posAttr.count; i += 3) {
        // Flat shading mode: Compute face center UV and apply same color to all 3 vertices
        const cu = (uvAttr.getX(i) + uvAttr.getX(i + 1) + uvAttr.getX(i + 2)) / 3
        const cv = 1 - (uvAttr.getY(i) + uvAttr.getY(i + 1) + uvAttr.getY(i + 2)) / 3

        const px = Math.min(Math.max(Math.floor(cu * w), 0), w - 1)
        const py = Math.min(Math.max(Math.floor(cv * h), 0), h - 1)
        const idx = (py * w + px) * 4

        let r = imgData.data[idx] / 255
        let g = imgData.data[idx + 1] / 255
        let b = imgData.data[idx + 2] / 255

        if (isSimplified) {
          let minDist = Infinity
          let bestR = r, bestG = g, bestB = b
          for (let j = 0; j < EARTH_PALETTE.length; j++) {
            const p = EARTH_PALETTE[j]
            const dist = (r - p.r) ** 2 + (g - p.g) ** 2 + (b - p.b) ** 2
            if (dist < minDist) {
              minDist = dist
              bestR = p.r
              bestG = p.g
              bestB = p.b
            }
          }
          r = bestR
          g = bestG
          b = bestB
        }

        // Apply the same color to all 3 vertices of this face → solid flat color
        for (let v = 0; v < 3; v++) {
          colors[(i + v) * 3] = r
          colors[(i + v) * 3 + 1] = g
          colors[(i + v) * 3 + 2] = b
        }
      }
    }

    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    return geo
  }, [polygonDetail, colorPixelData, isSimplified, isBlended, isSmoothShaded])

  // Smooth the topology map to simplify mountain shapes and remove jagged high-frequency noise
  const smoothedBumpMap = useMemo(() => {
    const img = bumpMap.image as HTMLImageElement
    if (!img) return bumpMap
    
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth || 1024
    canvas.height = img.naturalHeight || 512
    const ctx = canvas.getContext('2d')!
    
    // Apply a low-pass filter (blur) to naturally smooth out sharp terrain spikes
    ctx.filter = 'blur(3px)'
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    
    return new CanvasTexture(canvas)
  }, [bumpMap])

  return (
    <group ref={groupRef} rotation-y={Math.PI / 2}>
      <mesh ref={earthRef} geometry={earthGeometry}>
        <meshStandardMaterial
          key={`${isSmoothShaded ? 'smooth' : 'flat'}-${isBlended ? 'blended' : 'flatcolor'}`}
          vertexColors={!isBlended}
          map={isBlended ? (isSimplified ? paletteTexture : colorMap) : null}
          displacementMap={smoothedBumpMap}
          displacementScale={2.0}
          flatShading={!isSmoothShaded}
          roughness={0.65}
          metalness={0.15}
        />
      </mesh>

      {/* Markers + connector lines */}
      {mountains.map(mountain => {
        const surfacePos = latLngToVector3(mountain.lat, mountain.lng, GLOBE_RADIUS)
        const markerPos = surfacePos.clone().normalize().multiplyScalar(GLOBE_RADIUS + 0.95)

        return (
          <group key={mountain.id}>
            <Marker
              mountain={mountain}
              position={markerPos}
              surfacePos={surfacePos}
              isSelected={selectedMountain?.id === mountain.id}
              isCompleted={completedIds.has(mountain.id)}
              onClick={onMountainSelect}
            />
          </group>
        )
      })}

      <GlobalClouds opacity={cloudOpacity} density={cloudDensity} />
    </group>
  )
}

// Wrapper with Suspense for texture loading
export function Globe(props: GlobeProps) {
  return (
    <Suspense fallback={null}>
      <GlobeMesh {...props} />
    </Suspense>
  )
}
