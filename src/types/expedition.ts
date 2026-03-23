export interface Waypoint {
  name: string
  lat: number
  lng: number
  elevation: number
  type: 'camp' | 'summit' | 'hazard' | 'waypoint' | 'trailhead'
}

export interface Route {
  id: string
  name: string
  distance: string       // e.g. "6.4 miles round trip"
  elevationGain: string  // e.g. "5,400 ft"
  difficulty: 'Easy' | 'Moderate' | 'Difficult' | 'Extreme'
  estimatedTime: string  // e.g. "6–10 hours"
  description: string
  waypoints: Waypoint[]
}

export interface ItineraryDay {
  day: number
  title: string          // e.g. "Approach", "Summit Push"
  startLocation: string
  endLocation: string
  startElevation: number
  endElevation: number
  startTime: string      // e.g. "06:00"
  endTime: string        // e.g. "14:00"
  notes: string
}

export interface GearItem {
  id: string
  name: string
  category: 'Essentials' | 'Clothing' | 'Safety' | 'Camping' | 'Nutrition'
  weight: number         // in ounces
  checked: boolean
}

export type GearTemplateName = 'alpine' | 'glacier' | 'winter'

export interface GearTemplate {
  id: GearTemplateName
  name: string
  items: Omit<GearItem, 'checked'>[]
}

export interface EmergencyContact {
  id: string
  name: string
  phone: string
  role: string           // e.g. "Climbing Partner", "Emergency Contact", "Guide"
}

export interface PermitReminder {
  id: string
  title: string
  dueDate: string
  notes: string
  completed: boolean
}

export interface ExpeditionPlan {
  id: string
  mountainId: string
  mountainName: string
  createdAt: string
  updatedAt: string
  route: Route | null
  itinerary: ItineraryDay[]
  gear: GearItem[]
  emergencyContacts: EmergencyContact[]
  permits: PermitReminder[]
  hazardNotes: string
}
