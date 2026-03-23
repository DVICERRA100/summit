import { useEffect, useRef, useMemo, useState, Suspense } from 'react'
import { createNoise2D, createNoise3D } from 'simplex-noise'
import { useFrame } from '@react-three/fiber'
import { Color, Group, Mesh, IcosahedronGeometry, CanvasTexture, Float32BufferAttribute, MeshStandardMaterial, Texture, Vector3 } from 'three'
import { Mountain } from '../data/mountains'
import { latLngToVector3 } from '../utils/math'
import { Marker } from './Marker'
import { useTexture } from '@react-three/drei'

const MAX_ELEVATION = 29100
const DISPLACEMENT_SCALE = 1.0
const MODEL_CLEARANCE_OFFSET = 0.2
const ELEVATION_MARKER_SCALE = 0.75
const GROUPING_THRESHOLD_DEGREES = 1.35
const OVERVIEW_CLUSTER_MIN_CAMERA_DISTANCE = 12
const OVERVIEW_CLUSTER_SCREEN_THRESHOLD_PX = 52
const GROUP_EXPANSION_SUPPRESSION_BASE_DEGREES = 2.2
const GROUP_EXPANSION_SUPPRESSION_PER_ICON_DEGREES = 0.4
const CLOUD_OCCLUSION_MAX_RADIUS = 1.05
const CLOUD_OCCLUSION_FEATHER = 0.32
const CLOUD_OCCLUSION_OUTER_FEATHER = 0.82
const CLOUD_OCCLUSION_DEBUG_MASK = false

function getElevationTier(elevation: number): string {
  if (elevation >= 26000) return 'violet'
  if (elevation >= 20000) return 'rose'
  if (elevation >= 14000) return 'amber'
  if (elevation >= 12000) return 'orange'
  if (elevation >= 10000) return 'emerald'
  return 'sky'
}

function getMarkerOffset(elevation: number): number {
  const normalizedElev = Math.min(elevation / MAX_ELEVATION, 1)
  return DISPLACEMENT_SCALE + MODEL_CLEARANCE_OFFSET + normalizedElev * ELEVATION_MARKER_SCALE
}

function angularDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = Math.PI / 180
  const dLat = (lat2 - lat1) * toRad
  const dLng = (lng2 - lng1) * toRad
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLng / 2) ** 2
  return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * (180 / Math.PI)
}

function getGroupKey(mountains: Mountain[]): string {
  return mountains.map(mountain => mountain.id).join('-')
}

function hasSameMountainIds(mountains: Mountain[], selectedIds: Set<string>): boolean {
  return mountains.length === selectedIds.size && mountains.every(mountain => selectedIds.has(mountain.id))
}

function getExpandedGroupSuppressionThreshold(groupSize: number): number {
  return GROUP_EXPANSION_SUPPRESSION_BASE_DEGREES + Math.max(0, Math.min(groupSize, 5) - 2) * GROUP_EXPANSION_SUPPRESSION_PER_ICON_DEGREES
}

export interface MountainGroup {
  mountains: Mountain[]
  center: { lat: number; lng: number }
}

interface RenderedMountainGroup extends MountainGroup {
  key: string
  range: string
  tier: string
  collectionIds: string[]
}

interface MarkerAxis {
  surfacePos: Vector3
  markerPos: Vector3
}

function groupNearbyMountains(mountains: Mountain[], thresholdDeg: number = GROUPING_THRESHOLD_DEGREES): MountainGroup[] {
  const used = new Set<string>()
  const groups: MountainGroup[] = []
  const sorted = [...mountains].sort((a, b) => b.elevation - a.elevation)

  for (const mountain of sorted) {
    if (used.has(mountain.id)) continue

    const group: Mountain[] = [mountain]
    used.add(mountain.id)

    for (const other of sorted) {
      if (used.has(other.id)) continue
      const sameRange = mountain.range === other.range
      const sameColorTier = getElevationTier(mountain.elevation) === getElevationTier(other.elevation)
      if (sameRange && sameColorTier && angularDistance(mountain.lat, mountain.lng, other.lat, other.lng) < thresholdDeg) {
        group.push(other)
        used.add(other.id)
      }
    }

    const avgLat = group.reduce((sum, item) => sum + item.lat, 0) / group.length
    const avgLng = group.reduce((sum, item) => sum + item.lng, 0) / group.length
    groups.push({ mountains: group, center: { lat: avgLat, lng: avgLng } })
  }

  return groups
}

interface GlobeProps {
  polygonDetail: number
  selectedMountain: Mountain | null
  selectedMountainGroup?: Mountain[] | null
  mountains: Mountain[]
  collectionMembershipById?: Record<string, string[]>
  highlightedCollectionMountainIds?: string[]
  activeCollectionId?: string | null
  selectedCollectionIds?: string[]
  completedIds: Set<string>
  cloudOpacity: number
  cloudDensity: number
  cloudSpeed?: number
  brightness?: number
  geometryBlendAmount?: number
  onMountainSelect: (mountains: Mountain[]) => void
  onMountainGroupCollapse?: () => void
  isSimplified?: boolean
  isBlended?: boolean
  isSmoothShaded?: boolean
}

type CloudShaderUniforms = {
  uMap: { value: Texture }
  uOpacity: { value: number }
  uAxisOrigin: { value: Vector3 }
  uAxisDirection: { value: Vector3 }
  uAxisRadius: { value: number }
  uAxisFeather: { value: number }
  uAxisOuterFeather: { value: number }
  uAxisEnabled: { value: number }
  uTime: { value: number }
  uDebug: { value: number }
}

const CLOUD_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;

    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const CLOUD_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform vec3 uAxisOrigin;
  uniform vec3 uAxisDirection;
  uniform float uAxisRadius;
  uniform float uAxisFeather;
  uniform float uAxisOuterFeather;
  uniform float uAxisEnabled;
  uniform float uTime;
  uniform float uDebug;

  varying vec2 vUv;
  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;

  void main() {
    float projected = -1.0;
    float radialDistance = 1e9;
    vec3 radialVector = vec3(0.0);
    float coreRadius = max(uAxisRadius - uAxisFeather, 0.0);
    float outerRadius = uAxisRadius + uAxisOuterFeather;
    float swirlBand = 0.0;

    if (uAxisEnabled > 0.001) {
      vec3 axisDirection = normalize(uAxisDirection);
      vec3 axisOffset = vWorldPosition - uAxisOrigin;
      projected = dot(axisOffset, axisDirection);

      if (projected >= 0.0) {
        vec3 closestPoint = uAxisOrigin + axisDirection * projected;
        radialVector = vWorldPosition - closestPoint;
        radialDistance = length(radialVector);

        float bandInner = smoothstep(coreRadius, uAxisRadius, radialDistance);
        float bandOuter = 1.0 - smoothstep(uAxisRadius, outerRadius, radialDistance);
        swirlBand = bandInner * bandOuter * uAxisEnabled;
      }
    }

    vec2 sampleUv = fract(vUv);
    if (swirlBand > 0.001) {
      float angular = atan(radialVector.z, radialVector.x);
      float subtlePhase = (uTime * 0.8) + projected * 0.22 + angular * 2.0;
      float innerBand = 1.0 - smoothstep(coreRadius, mix(coreRadius, uAxisRadius, 0.72), radialDistance);
      float irregularPhaseA = sin(angular * 6.5 + projected * 0.34 - uTime * 1.1);
      float irregularPhaseB = cos(angular * 11.0 - projected * 0.58 + uTime * 0.9);
      float irregularPhaseC = sin(angular * 17.0 + projected * 0.16 + uTime * 1.6);
      float irregularMix = 0.5 + 0.5 * clamp(irregularPhaseA * 0.45 + irregularPhaseB * 0.35 + irregularPhaseC * 0.2, -1.0, 1.0);
      float wispyStrength = swirlBand * mix(0.75, 1.35, irregularMix) * mix(1.0, 1.55, innerBand);

      sampleUv.x += sin(subtlePhase) * 0.012 * wispyStrength;
      sampleUv.y += cos(subtlePhase * 0.85) * 0.008 * wispyStrength;
      sampleUv.x += sin(subtlePhase * 2.4 + irregularPhaseB * 1.2) * 0.0065 * innerBand * swirlBand;
      sampleUv.y += cos(subtlePhase * 2.0 - irregularPhaseA * 1.1) * 0.005 * innerBand * swirlBand;
      sampleUv.x += cos(angular * 14.0 + uTime * 0.7 + projected * 0.12) * 0.004 * irregularMix * innerBand * swirlBand;
      sampleUv.y += sin(angular * 9.0 - uTime * 0.55 + projected * 0.2) * 0.0035 * irregularMix * innerBand * swirlBand;

      sampleUv = fract(sampleUv);
    }

    vec4 texel = texture2D(uMap, sampleUv);
    float alpha = texel.a * uOpacity;

    if (alpha <= 0.001) {
      discard;
    }

    if (uAxisEnabled > 0.001) {
      if (projected >= 0.0) {

        if (radialDistance <= coreRadius) {
          discard;
        }

        if (radialDistance < outerRadius) {
          float featherMask = smoothstep(coreRadius, outerRadius, radialDistance);
          alpha *= featherMask;
        }
      }
    }

    if (swirlBand > 0.001) {
      float innerBand = 1.0 - smoothstep(coreRadius, mix(coreRadius, uAxisRadius, 0.72), radialDistance);
      alpha = min(1.0, alpha * (1.0 + swirlBand * (0.1 + innerBand * 0.12)));
    }

    vec3 lightDirection = normalize(vec3(0.55, 0.72, 0.42));
    float diffuse = 0.72 + 0.28 * max(dot(normalize(vWorldNormal), lightDirection), 0.0);
    vec3 color = mix(vec3(0.84, 0.89, 0.96), vec3(1.0), diffuse);

    if (uDebug > 0.5 && projected >= 0.0 && radialDistance < uAxisRadius) {
      color = radialDistance <= coreRadius ? vec3(1.0, 0.15, 0.15) : vec3(1.0, 0.82, 0.2);
      alpha = 0.95;
    }

    gl_FragColor = vec4(color, alpha);
  }
`

function GlobalClouds({
  opacity,
  density,
  speed = 1,
  selectedMarkerAxis,
  globeGroupRef,
}: {
  opacity: number
  density: number
  speed?: number
  selectedMarkerAxis: MarkerAxis | null
  globeGroupRef: React.RefObject<Group | null>
}) {
  const layersRef = useRef<Group>(null)
  const occlusionProgressRef = useRef(0)
  const noise = useMemo(() => createNoise2D(), [])
  const noise3D = useMemo(() => createNoise3D(), [])
  const originWorld = useMemo(() => new Vector3(), [])
  const markerWorld = useMemo(() => new Vector3(), [])
  const axisDirectionWorld = useMemo(() => new Vector3(0, 1, 0), [])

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
        const sinPhi = Math.sin(phi)
        const sx = sinPhi * Math.cos(theta)
        const sy = Math.cos(phi)
        const sz = sinPhi * Math.sin(theta)

        let n = 0
        let amp = 0.5
        let freq = density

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
        data[idx] = 255
        data[idx + 1] = 255
        data[idx + 2] = 255
        data[idx + 3] = alpha
      }
    }

    ctx.putImageData(imgData, 0, 0)
    return new CanvasTexture(canvas)
  }, [density, noise3D])

  const layerData = useMemo(() => [
    { radius: 5.15, speedMult: 0.04, opacityMult: 1.0, seed: Math.random() * 100 },
    { radius: 5.19, speedMult: 0.03, opacityMult: 0.6, seed: Math.random() * 100 },
    { radius: 5.23, speedMult: 0.02, opacityMult: 0.3, seed: Math.random() * 100 },
  ], [])

  const cloudUniformsRef = useRef<CloudShaderUniforms[] | null>(null)
  if (!cloudUniformsRef.current) {
    cloudUniformsRef.current = layerData.map(data => ({
      uMap: { value: cloudTexture },
      uOpacity: { value: opacity * data.opacityMult },
      uAxisOrigin: { value: new Vector3() },
      uAxisDirection: { value: new Vector3(0, 1, 0) },
      uAxisRadius: { value: 0 },
      uAxisFeather: { value: CLOUD_OCCLUSION_FEATHER },
      uAxisOuterFeather: { value: CLOUD_OCCLUSION_OUTER_FEATHER },
      uAxisEnabled: { value: 0 },
      uTime: { value: 0 },
      uDebug: { value: CLOUD_OCCLUSION_DEBUG_MASK ? 1 : 0 },
    }))
  }
  const cloudUniforms = cloudUniformsRef.current

  const selectedOcclusion = useMemo(() => {
    if (!selectedMarkerAxis) return null
    return {
      origin: selectedMarkerAxis.surfacePos.clone(),
      marker: selectedMarkerAxis.markerPos.clone(),
    }
  }, [selectedMarkerAxis])

  useEffect(() => {
    cloudUniforms.forEach((uniforms, index) => {
      uniforms.uMap.value = cloudTexture
      uniforms.uOpacity.value = opacity * layerData[index].opacityMult
      uniforms.uDebug.value = CLOUD_OCCLUSION_DEBUG_MASK ? 1 : 0
    })
  }, [cloudTexture, cloudUniforms, layerData, opacity])

  useFrame(({ clock }, delta) => {
    if (!layersRef.current) return
    const t = clock.getElapsedTime()

    layersRef.current.children.forEach((child, i) => {
      const data = layerData[i]
      const driftX = noise(t * 0.02, data.seed) * 0.1
      const driftY = noise(t * 0.015, data.seed + 10) * 0.4
      const driftZ = noise(t * 0.02, data.seed + 20) * 0.1
      const layerSpeed = data.speedMult * speed

      child.rotation.x += driftX * layerSpeed
      child.rotation.y += (0.2 + driftY) * layerSpeed
      child.rotation.z += driftZ * layerSpeed
    })

    if (selectedOcclusion) {
      originWorld.copy(selectedOcclusion.origin)
      markerWorld.copy(selectedOcclusion.marker)

      if (globeGroupRef.current) {
        originWorld.applyMatrix4(globeGroupRef.current.matrixWorld)
        markerWorld.applyMatrix4(globeGroupRef.current.matrixWorld)
      }

      axisDirectionWorld.copy(markerWorld).sub(originWorld).normalize()
    }

    const nextTarget = selectedOcclusion ? 1 : 0
    occlusionProgressRef.current += (nextTarget - occlusionProgressRef.current) * Math.min(1, delta * 1.7)
    const easedProgress = 1 - Math.pow(1 - occlusionProgressRef.current, 3)
    const radius = CLOUD_OCCLUSION_MAX_RADIUS * easedProgress

    cloudUniforms.forEach((uniforms) => {
      uniforms.uAxisRadius.value = radius
      uniforms.uAxisFeather.value = CLOUD_OCCLUSION_FEATHER
      uniforms.uAxisOuterFeather.value = CLOUD_OCCLUSION_OUTER_FEATHER
      uniforms.uAxisEnabled.value = occlusionProgressRef.current
      uniforms.uTime.value = t * speed
      uniforms.uDebug.value = CLOUD_OCCLUSION_DEBUG_MASK ? 1 : 0

      if (selectedOcclusion) {
        uniforms.uAxisOrigin.value.copy(originWorld)
        uniforms.uAxisDirection.value.copy(axisDirectionWorld)
      }
    })
  })

  return (
    <group ref={layersRef}>
      {layerData.map((data, i) => (
        <mesh key={i}>
          <sphereGeometry args={[data.radius, 64, 64]} />
          <shaderMaterial
            uniforms={cloudUniforms[i]}
            vertexShader={CLOUD_VERTEX_SHADER}
            fragmentShader={CLOUD_FRAGMENT_SHADER}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}

const EARTH_PALETTE = [
  { r: 0.05, g: 0.12, b: 0.25 },
  { r: 0.15, g: 0.30, b: 0.45 },
  { r: 0.16, g: 0.28, b: 0.15 },
  { r: 0.38, g: 0.45, b: 0.25 },
  { r: 0.76, g: 0.65, b: 0.45 },
  { r: 0.45, g: 0.42, b: 0.38 },
  { r: 0.90, g: 0.90, b: 0.92 },
]

function GlobeMesh({ polygonDetail, selectedMountain, selectedMountainGroup = null, mountains, collectionMembershipById = {}, highlightedCollectionMountainIds = [], activeCollectionId = null, selectedCollectionIds = [], completedIds, cloudOpacity, cloudDensity, cloudSpeed = 1, brightness = 1, geometryBlendAmount = 0.5, onMountainSelect, onMountainGroupCollapse, isSimplified, isBlended, isSmoothShaded }: GlobeProps) {
  const earthRef = useRef<Mesh>(null)
  const groupRef = useRef<Group>(null)
  const targetColor = useMemo(() => new Color(), [])
  const renderedMarkerSignatureRef = useRef('')

  const GLOBE_RADIUS = 5
  const groupedMarkers = useMemo(() => groupNearbyMountains(mountains), [mountains])
  const baseMarkerGroups = useMemo<RenderedMountainGroup[]>(() => (
    groupedMarkers.map(group => {
      const sortedMountains = [...group.mountains].sort((a, b) => b.elevation - a.elevation)
      return {
        mountains: sortedMountains,
        center: group.center,
        key: getGroupKey(sortedMountains),
        range: sortedMountains[0]?.range ?? '',
        tier: getElevationTier(sortedMountains[0]?.elevation ?? 0),
        collectionIds: [...new Set(sortedMountains.flatMap(mountain => collectionMembershipById[mountain.id] ?? []))],
      }
    })
  ), [collectionMembershipById, groupedMarkers])
  const baseMarkerSignature = useMemo(
    () => baseMarkerGroups.map(group => group.key).join('|'),
    [baseMarkerGroups]
  )
  const [renderedMarkerGroups, setRenderedMarkerGroups] = useState<RenderedMountainGroup[]>(baseMarkerGroups)

  useEffect(() => {
    if (selectedMountainGroup && selectedMountainGroup.length > 1 && !selectedMountain) return
    renderedMarkerSignatureRef.current = baseMarkerSignature
    setRenderedMarkerGroups(baseMarkerGroups)
  }, [baseMarkerGroups, baseMarkerSignature, selectedMountain, selectedMountainGroup])

  const suppressedGroupKeys = useMemo(() => {
    if (!selectedMountainGroup || selectedMountainGroup.length <= 1) return new Set<string>()

    const selectedIds = new Set(selectedMountainGroup.map(mountain => mountain.id))
    const selectedGroup = renderedMarkerGroups.find(group => hasSameMountainIds(group.mountains, selectedIds))
    if (!selectedGroup) return new Set<string>()

    const suppressionThreshold = getExpandedGroupSuppressionThreshold(selectedGroup.mountains.length)
    const suppressed = new Set<string>()

    renderedMarkerGroups.forEach(group => {
      if (hasSameMountainIds(group.mountains, selectedIds)) return

      const distance = angularDistance(
        selectedGroup.center.lat,
        selectedGroup.center.lng,
        group.center.lat,
        group.center.lng
      )

      if (distance < suppressionThreshold) {
        suppressed.add(group.key)
      }
    })

    return suppressed
  }, [renderedMarkerGroups, selectedMountainGroup])

  const selectedMarkerAxis = useMemo(() => {
    if (!selectedMountain) return null

    const selectedGroup = groupedMarkers.find(group =>
      group.mountains.some(mountain => mountain.id === selectedMountain.id)
    )
    if (!selectedGroup) return null

    const markerElevation = Math.max(...selectedGroup.mountains.map(mountain => mountain.elevation))
    const surfacePos = latLngToVector3(selectedGroup.center.lat, selectedGroup.center.lng, GLOBE_RADIUS)
    const markerPos = surfacePos.clone().normalize().multiplyScalar(GLOBE_RADIUS + getMarkerOffset(markerElevation))

    return { surfacePos, markerPos }
  }, [GLOBE_RADIUS, groupedMarkers, selectedMountain])

  const [colorMap, bumpMap] = useTexture([
    'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
    'https://unpkg.com/three-globe/example/img/earth-topology.png'
  ])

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

  const paletteTexture = useMemo(() => {
    if (!colorMap || !colorMap.image) return colorMap

    const img = colorMap.image as HTMLImageElement
    const canvas = document.createElement('canvas')
    const w = canvas.width = img.naturalWidth || 1024
    const h = canvas.height = img.naturalHeight || 512
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0, w, h)

    const imgData = ctx.getImageData(0, 0, w, h)
    for (let i = 0; i < imgData.data.length; i += 4) {
      const r = imgData.data[i] / 255
      const g = imgData.data[i + 1] / 255
      const b = imgData.data[i + 2] / 255
      let minDist = Infinity
      let bestR = r
      let bestG = g
      let bestB = b

      for (let j = 0; j < EARTH_PALETTE.length; j++) {
        const p = EARTH_PALETTE[j]
        const dist = (r - p.r) * (r - p.r) + (g - p.g) * (g - p.g) + (b - p.b) * (b - p.b)
        if (dist < minDist) {
          minDist = dist
          bestR = p.r
          bestG = p.g
          bestB = p.b
        }
      }

      imgData.data[i] = bestR * 255
      imgData.data[i + 1] = bestG * 255
      imgData.data[i + 2] = bestB * 255
    }

    ctx.putImageData(imgData, 0, 0)
    return new CanvasTexture(canvas)
  }, [colorMap])

  const earthGeometry = useMemo(() => {
    const geo = new IcosahedronGeometry(GLOBE_RADIUS, Math.floor(polygonDetail))

    if (!colorPixelData) return geo

    const { data: imgData, w, h } = colorPixelData
    const uvAttr = geo.attributes.uv
    const posAttr = geo.attributes.position
    const colors = new Float32Array(posAttr.count * 3)

    if (!isBlended) {
      for (let i = 0; i < posAttr.count; i += 3) {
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
          let bestR = r
          let bestG = g
          let bestB = b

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

        for (let v = 0; v < 3; v++) {
          colors[(i + v) * 3] = r
          colors[(i + v) * 3 + 1] = g
          colors[(i + v) * 3 + 2] = b
        }
      }
    }

    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    return geo
  }, [polygonDetail, colorPixelData, isSimplified, isBlended])

  const smoothedBumpMap = useMemo(() => {
    const img = bumpMap.image as HTMLImageElement
    if (!img) return bumpMap

    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth || 1024
    canvas.height = img.naturalHeight || 512
    const ctx = canvas.getContext('2d')!
    const blurPx = (Math.min(Math.max(geometryBlendAmount, 0), 1) * 6).toFixed(1)
    ctx.filter = `blur(${blurPx}px)`
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const texture = new CanvasTexture(canvas)
    texture.needsUpdate = true
    return texture
  }, [bumpMap, geometryBlendAmount])

  useFrame(({ camera, size }, delta) => {
    if (!groupRef.current || !earthRef.current) return

    const targetScale = selectedMountain ? 1.018 : 1
    const nextScale = groupRef.current.scale.x + (targetScale - groupRef.current.scale.x) * Math.min(1, delta * 3.5)
    groupRef.current.scale.setScalar(nextScale)

    const targetEmissive = (selectedMountain ? 0.11 : 0.065) * brightness
    const material = earthRef.current.material as MeshStandardMaterial
    if (typeof material.emissiveIntensity === 'number') {
      material.emissiveIntensity += (targetEmissive - material.emissiveIntensity) * Math.min(1, delta * 4)
    }
    targetColor.setScalar(brightness)
    material.color.lerp(targetColor, Math.min(1, delta * 4))

    if (!selectedMountainGroup && !selectedMountain && camera.position.length() >= OVERVIEW_CLUSTER_MIN_CAMERA_DISTANCE) {
      const cameraDirection = camera.position.clone().normalize()
      const thresholdPx = OVERVIEW_CLUSTER_SCREEN_THRESHOLD_PX * Math.min(1.45, camera.position.length() / 15)
      const groupIndexLookup = new Map(baseMarkerGroups.map((group, index) => [group.key, index]))

      const projectedGroups = baseMarkerGroups.flatMap(group => {
        const groupElevation = Math.max(...group.mountains.map(mountain => mountain.elevation))
        const surfacePos = latLngToVector3(group.center.lat, group.center.lng, GLOBE_RADIUS)
        const markerPos = surfacePos.clone().normalize().multiplyScalar(GLOBE_RADIUS + getMarkerOffset(groupElevation))
        const worldPos = markerPos.clone().applyMatrix4(groupRef.current!.matrixWorld)
        const normalizedWorld = worldPos.clone().normalize()

        if (normalizedWorld.dot(cameraDirection) <= 0.12) return []

        const projected = worldPos.clone().project(camera)
        if (projected.z < -1 || projected.z > 1) return []

        return [{
          group,
          x: (projected.x * 0.5 + 0.5) * size.width,
          y: (-projected.y * 0.5 + 0.5) * size.height,
        }]
      })

      const visibleGroupKeys = new Set(projectedGroups.map(entry => entry.group.key))
      const usedKeys = new Set<string>()
      const nextMarkerGroups: RenderedMountainGroup[] = []

      for (const entry of projectedGroups) {
        if (usedKeys.has(entry.group.key)) continue

        const cluster = [entry]
        const queue = [entry]
        usedKeys.add(entry.group.key)

        while (queue.length > 0) {
          const current = queue.shift()!

          for (const candidate of projectedGroups) {
            if (usedKeys.has(candidate.group.key)) continue
            if (candidate.group.range !== entry.group.range) continue
            if (candidate.group.tier !== entry.group.tier) continue

            const dx = current.x - candidate.x
            const dy = current.y - candidate.y
            if (Math.hypot(dx, dy) <= thresholdPx) {
              usedKeys.add(candidate.group.key)
              queue.push(candidate)
              cluster.push(candidate)
            }
          }
        }

        if (cluster.length === 1) {
          nextMarkerGroups.push(cluster[0].group)
          continue
        }

        const mergedMountains = cluster
          .flatMap(item => item.group.mountains)
          .sort((a, b) => b.elevation - a.elevation)

        const totalMountains = mergedMountains.length || 1
        const weightedLat = cluster.reduce((sum, item) => sum + item.group.center.lat * item.group.mountains.length, 0) / totalMountains
        const weightedLng = cluster.reduce((sum, item) => sum + item.group.center.lng * item.group.mountains.length, 0) / totalMountains

        nextMarkerGroups.push({
          mountains: mergedMountains,
          center: { lat: weightedLat, lng: weightedLng },
          key: cluster.map(item => item.group.key).sort().join('::'),
          range: cluster[0].group.range,
          tier: cluster[0].group.tier,
          collectionIds: [...new Set(cluster.flatMap(item => item.group.collectionIds))],
        })
      }

      baseMarkerGroups.forEach(group => {
        if (!visibleGroupKeys.has(group.key)) {
          nextMarkerGroups.push(group)
        }
      })

      nextMarkerGroups.sort((a, b) => {
        const aIndexes = a.key.split('::').map(key => groupIndexLookup.get(key) ?? 9999)
        const bIndexes = b.key.split('::').map(key => groupIndexLookup.get(key) ?? 9999)
        return Math.min(...aIndexes) - Math.min(...bIndexes)
      })

      const nextSignature = nextMarkerGroups.map(group => group.key).join('|')
      if (nextSignature !== renderedMarkerSignatureRef.current) {
        renderedMarkerSignatureRef.current = nextSignature
        setRenderedMarkerGroups(nextMarkerGroups)
      }
    } else if (!selectedMountainGroup && renderedMarkerSignatureRef.current !== baseMarkerSignature) {
      renderedMarkerSignatureRef.current = baseMarkerSignature
      setRenderedMarkerGroups(baseMarkerGroups)
    }
  })

  return (
    <group ref={groupRef} rotation-y={Math.PI / 2}>
      <mesh ref={earthRef} geometry={earthGeometry}>
        <meshStandardMaterial
          key={`${isSmoothShaded ? 'smooth' : 'flat'}-${isBlended ? 'blended' : 'flatcolor'}-${Math.round(geometryBlendAmount * 100)}`}
          vertexColors={!isBlended}
          map={isBlended ? (isSimplified ? paletteTexture : colorMap) : null}
          displacementMap={smoothedBumpMap}
          displacementScale={DISPLACEMENT_SCALE}
          flatShading={!isSmoothShaded}
          roughness={0.58}
          metalness={0.1}
          color={[brightness, brightness, brightness]}
          emissive="#0f172a"
          emissiveIntensity={0.065 * brightness}
        />
      </mesh>

      {renderedMarkerGroups.map(group => {
        const groupKey = group.key
        const primaryMountain = group.mountains[0]
        const groupElevation = Math.max(...group.mountains.map(mountain => mountain.elevation))
        const surfacePos = latLngToVector3(group.center.lat, group.center.lng, GLOBE_RADIUS)
        const markerPos = surfacePos.clone().normalize().multiplyScalar(GLOBE_RADIUS + getMarkerOffset(groupElevation))
        const activeGroupIds = selectedMountainGroup ? new Set(selectedMountainGroup.map(mountain => mountain.id)) : null
        const isHighlightedBySelection = group.mountains.some(mountain => highlightedCollectionMountainIds.includes(mountain.id))
        const isInActiveCollection = !!activeCollectionId && group.collectionIds.includes(activeCollectionId)

        return (
          <group key={groupKey}>
            <Marker
              mountains={group.mountains}
              mountain={primaryMountain}
              position={markerPos}
              surfacePos={surfacePos}
              onGroupCollapse={onMountainGroupCollapse}
              isSelected={group.mountains.some(mountain => selectedMountain?.id === mountain.id)}
              isCompleted={group.mountains.some(mountain => completedIds.has(mountain.id))}
              selectedMountainId={selectedMountain?.id ?? null}
              isTemporarilyHidden={suppressedGroupKeys.has(groupKey)}
              isGroupActive={activeGroupIds ? hasSameMountainIds(group.mountains, activeGroupIds) : false}
              isCollectionHighlighted={isHighlightedBySelection || isInActiveCollection || selectedCollectionIds.some(collectionId => group.collectionIds.includes(collectionId))}
              onClick={onMountainSelect}
            />
          </group>
        )
      })}

      <GlobalClouds
        opacity={cloudOpacity}
        density={cloudDensity}
        speed={cloudSpeed}
        selectedMarkerAxis={selectedMarkerAxis}
        globeGroupRef={groupRef}
      />
    </group>
  )
}

export function Globe(props: GlobeProps) {
  return (
    <Suspense fallback={null}>
      <GlobeMesh {...props} />
    </Suspense>
  )
}
