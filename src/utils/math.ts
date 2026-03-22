import { Vector3 } from 'three'

/**
 * Converts latitude/longitude to a 3D position that matches
 * Three.js PolyhedronGeometry (IcosahedronGeometry) UV mapping.
 *
 * PolyhedronGeometry computes UVs as:
 *   u = atan2(z, -x) / (2π) + 0.5
 *   v = atan2(-y, sqrt(x²+z²)) / π + 0.5
 *
 * Inverting these for standard equirectangular (lng=-180→u=0, lng=+180→u=1):
 *   x = -r·cos(lat)·cos(lng)
 *   y =  r·sin(lat)
 *   z =  r·cos(lat)·sin(lng)
 */
export function latLngToVector3(lat: number, lng: number, radius: number): Vector3 {
  const latRad = lat * (Math.PI / 180)
  const lngRad = lng * (Math.PI / 180)

  const x = -radius * Math.cos(latRad) * Math.cos(lngRad)
  const y =  radius * Math.sin(latRad)
  const z =  radius * Math.cos(latRad) * Math.sin(lngRad)

  return new Vector3(x, y, z)
}
