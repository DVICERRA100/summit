import { Route, GearTemplate } from '../types/expedition'

// ═══════════════════════════════════════════════
// CURATED ROUTES PER MOUNTAIN
// ═══════════════════════════════════════════════

export const MOUNTAIN_ROUTES: Record<string, Route[]> = {
  'hood': [
    {
      id: 'hood-south',
      name: 'South Side (Standard)',
      distance: '~6.4 mi RT',
      elevationGain: '5,400 ft',
      difficulty: 'Moderate',
      estimatedTime: '6–10 hours',
      description: 'The most popular route via Palmer Glacier, Crater Rock, and the Pearly Gates.',
      waypoints: [
        { name: 'Timberline Lodge', lat: 45.3311, lng: -121.7113, elevation: 6000, type: 'trailhead' },
        { name: 'Palmer Lift', lat: 45.3500, lng: -121.7080, elevation: 8500, type: 'waypoint' },
        { name: 'Crater Rock', lat: 45.3650, lng: -121.6980, elevation: 10200, type: 'hazard' },
        { name: 'Hogsback', lat: 45.3700, lng: -121.6970, elevation: 10600, type: 'waypoint' },
        { name: 'Pearly Gates', lat: 45.3720, lng: -121.6960, elevation: 11000, type: 'waypoint' },
        { name: 'Summit', lat: 45.3736, lng: -121.6960, elevation: 11249, type: 'summit' },
      ]
    },
    {
      id: 'hood-leuthold',
      name: 'Leuthold Couloir',
      distance: '~7 mi RT',
      elevationGain: '5,400 ft',
      difficulty: 'Difficult',
      estimatedTime: '8–12 hours',
      description: 'A steep couloir on the west side, offering a more technical alternative.',
      waypoints: [
        { name: 'Timberline Lodge', lat: 45.3311, lng: -121.7113, elevation: 6000, type: 'trailhead' },
        { name: 'Illumination Saddle', lat: 45.3600, lng: -121.7100, elevation: 9400, type: 'camp' },
        { name: 'Leuthold Couloir Base', lat: 45.3680, lng: -121.7050, elevation: 10000, type: 'waypoint' },
        { name: 'Summit', lat: 45.3736, lng: -121.6960, elevation: 11249, type: 'summit' },
      ]
    },
  ],

  'rainier': [
    {
      id: 'rainier-dc',
      name: 'Disappointment Cleaver',
      distance: '~16 mi RT',
      elevationGain: '9,000 ft',
      difficulty: 'Difficult',
      estimatedTime: '2–3 days',
      description: 'The most popular route on Rainier, via Camp Muir and the Ingraham Glacier.',
      waypoints: [
        { name: 'Paradise', lat: 46.7860, lng: -121.7353, elevation: 5400, type: 'trailhead' },
        { name: 'Camp Muir', lat: 46.8354, lng: -121.7236, elevation: 10080, type: 'camp' },
        { name: 'Ingraham Flats', lat: 46.8450, lng: -121.7150, elevation: 11100, type: 'camp' },
        { name: 'Disappointment Cleaver', lat: 46.8500, lng: -121.7200, elevation: 12300, type: 'hazard' },
        { name: 'Summit – Columbia Crest', lat: 46.8523, lng: -121.7603, elevation: 14411, type: 'summit' },
      ]
    },
    {
      id: 'rainier-emmons',
      name: 'Emmons Glacier',
      distance: '~15 mi RT',
      elevationGain: '9,000 ft',
      difficulty: 'Difficult',
      estimatedTime: '2–3 days',
      description: 'The largest glacier route in the lower 48 states, via Camp Schurman.',
      waypoints: [
        { name: 'White River Campground', lat: 46.9000, lng: -121.6400, elevation: 4400, type: 'trailhead' },
        { name: 'Camp Schurman', lat: 46.8700, lng: -121.6900, elevation: 9500, type: 'camp' },
        { name: 'The Corridor', lat: 46.8600, lng: -121.7100, elevation: 12000, type: 'hazard' },
        { name: 'Summit – Columbia Crest', lat: 46.8523, lng: -121.7603, elevation: 14411, type: 'summit' },
      ]
    },
  ],

  'denali': [
    {
      id: 'denali-west-buttress',
      name: 'West Buttress (Standard)',
      distance: '~34 mi RT',
      elevationGain: '13,500 ft',
      difficulty: 'Extreme',
      estimatedTime: '17–21 days',
      description: 'The standard route, via Kahiltna Glacier to high camp at 17,200 ft.',
      waypoints: [
        { name: 'Kahiltna Base Camp', lat: 63.0800, lng: -151.1800, elevation: 7200, type: 'trailhead' },
        { name: 'Camp 1 – Ski Hill', lat: 63.0700, lng: -151.1200, elevation: 7800, type: 'camp' },
        { name: 'Camp 2 – Motorcycle Hill', lat: 63.0650, lng: -151.0900, elevation: 9700, type: 'camp' },
        { name: 'Camp 3 – Genet Basin', lat: 63.0600, lng: -151.0500, elevation: 11200, type: 'camp' },
        { name: 'Camp 4 – Advance BC', lat: 63.0750, lng: -151.0200, elevation: 14200, type: 'camp' },
        { name: 'High Camp', lat: 63.0720, lng: -151.0050, elevation: 17200, type: 'camp' },
        { name: 'Denali Summit', lat: 63.0695, lng: -151.0074, elevation: 20310, type: 'summit' },
      ]
    },
  ],

  'everest': [
    {
      id: 'everest-south',
      name: 'South Col (Nepal)',
      distance: '~45 mi RT',
      elevationGain: '11,500 ft from BC',
      difficulty: 'Extreme',
      estimatedTime: '6–8 weeks',
      description: 'Classic route via Khumbu Icefall, Western Cwm, Lhotse Face, and South Col.',
      waypoints: [
        { name: 'Everest Base Camp', lat: 28.0025, lng: 86.8528, elevation: 17598, type: 'trailhead' },
        { name: 'Camp 1 (above Icefall)', lat: 27.9900, lng: 86.8600, elevation: 19500, type: 'camp' },
        { name: 'Camp 2 (Advance BC)', lat: 27.9811, lng: 86.8900, elevation: 21300, type: 'camp' },
        { name: 'Camp 3 (Lhotse Face)', lat: 27.9700, lng: 86.9100, elevation: 23600, type: 'camp' },
        { name: 'Camp 4 (South Col)', lat: 27.9650, lng: 86.9233, elevation: 26000, type: 'camp' },
        { name: 'Hillary Step', lat: 27.9860, lng: 86.9250, elevation: 28750, type: 'hazard' },
        { name: 'Summit', lat: 27.9881, lng: 86.9250, elevation: 29032, type: 'summit' },
      ]
    },
  ],

  'kilimanjaro': [
    {
      id: 'kili-machame',
      name: 'Machame Route (Whiskey Route)',
      distance: '~37 mi RT',
      elevationGain: '13,700 ft',
      difficulty: 'Moderate',
      estimatedTime: '6–7 days',
      description: 'The most scenic route on Kilimanjaro, offering varied terrain and good acclimatization.',
      waypoints: [
        { name: 'Machame Gate', lat: -3.1000, lng: 37.2200, elevation: 5640, type: 'trailhead' },
        { name: 'Machame Camp', lat: -3.0900, lng: 37.2500, elevation: 9350, type: 'camp' },
        { name: 'Shira Camp', lat: -3.0600, lng: 37.2800, elevation: 12600, type: 'camp' },
        { name: 'Barranco Camp', lat: -3.0700, lng: 37.3200, elevation: 13044, type: 'camp' },
        { name: 'Barafu Camp', lat: -3.0650, lng: 37.3500, elevation: 15331, type: 'camp' },
        { name: 'Uhuru Peak', lat: -3.0674, lng: 37.3556, elevation: 19341, type: 'summit' },
      ]
    },
  ],

  'montblanc': [
    {
      id: 'mb-gouter',
      name: 'Goûter Route (Normal Route)',
      distance: '~14 mi RT',
      elevationGain: '8,100 ft',
      difficulty: 'Difficult',
      estimatedTime: '2 days',
      description: 'The standard route from Saint-Gervais via the Goûter Hut.',
      waypoints: [
        { name: 'Nid d\'Aigle', lat: 45.8600, lng: 6.7900, elevation: 7776, type: 'trailhead' },
        { name: 'Goûter Hut', lat: 45.8500, lng: 6.8200, elevation: 12589, type: 'camp' },
        { name: 'Dôme du Goûter', lat: 45.8400, lng: 6.8400, elevation: 14121, type: 'waypoint' },
        { name: 'Vallot Shelter', lat: 45.8350, lng: 6.8550, elevation: 14311, type: 'waypoint' },
        { name: 'Summit', lat: 45.8326, lng: 6.8652, elevation: 15774, type: 'summit' },
      ]
    },
  ],

  'aconcagua': [
    {
      id: 'acon-normal',
      name: 'Normal Route (Northwest Ridge)',
      distance: '~40 mi RT',
      elevationGain: '9,800 ft from BC',
      difficulty: 'Difficult',
      estimatedTime: '14–20 days',
      description: 'The standard route requiring no technical climbing, but extreme altitude.',
      waypoints: [
        { name: 'Confluencia Camp', lat: -32.7200, lng: -69.9800, elevation: 11152, type: 'camp' },
        { name: 'Plaza de Mulas (BC)', lat: -32.6800, lng: -70.0000, elevation: 14340, type: 'camp' },
        { name: 'Camp Canada', lat: -32.6700, lng: -70.0050, elevation: 16076, type: 'camp' },
        { name: 'Nido de Condores', lat: -32.6600, lng: -70.0100, elevation: 18200, type: 'camp' },
        { name: 'Camp Colera', lat: -32.6580, lng: -70.0120, elevation: 19520, type: 'camp' },
        { name: 'La Canaleta', lat: -32.6550, lng: -70.0130, elevation: 22000, type: 'hazard' },
        { name: 'Summit', lat: -32.6532, lng: -70.0109, elevation: 22837, type: 'summit' },
      ]
    },
  ],

  'k2': [
    {
      id: 'k2-abruzzi',
      name: 'Abruzzi Spur',
      distance: '~25 mi RT',
      elevationGain: '11,500 ft from BC',
      difficulty: 'Extreme',
      estimatedTime: '6–8 weeks',
      description: 'The classic and most attempted route on K2, via the southeast ridge.',
      waypoints: [
        { name: 'K2 Base Camp', lat: 35.8600, lng: 76.5100, elevation: 16700, type: 'trailhead' },
        { name: 'Camp 1', lat: 35.8650, lng: 76.5120, elevation: 19700, type: 'camp' },
        { name: 'Camp 2', lat: 35.8700, lng: 76.5130, elevation: 21300, type: 'camp' },
        { name: 'Camp 3 (Black Pyramid)', lat: 35.8720, lng: 76.5135, elevation: 23400, type: 'camp' },
        { name: 'Camp 4 (Shoulder)', lat: 35.8750, lng: 76.5140, elevation: 25080, type: 'camp' },
        { name: 'Bottleneck', lat: 35.8780, lng: 76.5130, elevation: 27200, type: 'hazard' },
        { name: 'Summit', lat: 35.8800, lng: 76.5133, elevation: 28251, type: 'summit' },
      ]
    },
  ],
}

// ═══════════════════════════════════════════════
// FALLBACK ROUTE FOR UNCURATED MOUNTAINS
// ═══════════════════════════════════════════════

export function generateFallbackRoute(mountainId: string, mountainName: string, lat: number, lng: number, elevation: number): Route {
  const difficulty = elevation >= 20000 ? 'Extreme' : elevation >= 14000 ? 'Difficult' : elevation >= 10000 ? 'Moderate' : 'Easy'
  const gain = Math.round(elevation * 0.4)
  const timeEstimate = elevation >= 20000 ? 'Multi-day expedition' : elevation >= 14000 ? '1–3 days' : '6–12 hours'

  return {
    id: `${mountainId}-standard`,
    name: 'Standard Route',
    distance: `~${Math.round(elevation / 1000)} mi RT (est.)`,
    elevationGain: `${gain.toLocaleString()} ft (est.)`,
    difficulty,
    estimatedTime: timeEstimate,
    description: `The standard approach route for ${mountainName}. Detailed waypoint data is not yet available for this peak.`,
    waypoints: [
      { name: 'Trailhead', lat, lng, elevation: Math.round(elevation * 0.5), type: 'trailhead' },
      { name: 'High Camp', lat, lng, elevation: Math.round(elevation * 0.85), type: 'camp' },
      { name: 'Summit', lat, lng, elevation, type: 'summit' },
    ]
  }
}

export function getRoutesForMountain(mountainId: string, mountainName: string, lat: number, lng: number, elevation: number): Route[] {
  return MOUNTAIN_ROUTES[mountainId] || [generateFallbackRoute(mountainId, mountainName, lat, lng, elevation)]
}

// ═══════════════════════════════════════════════
// GEAR TEMPLATES
// ═══════════════════════════════════════════════

export const GEAR_TEMPLATES: GearTemplate[] = [
  {
    id: 'alpine',
    name: 'Alpine Climb',
    items: [
      // Essentials
      { id: 'boots', name: 'Mountaineering Boots', category: 'Essentials', weight: 72 },
      { id: 'crampons', name: 'Crampons', category: 'Essentials', weight: 32 },
      { id: 'ice-axe', name: 'Ice Axe', category: 'Essentials', weight: 20 },
      { id: 'helmet', name: 'Climbing Helmet', category: 'Essentials', weight: 14 },
      { id: 'harness', name: 'Harness', category: 'Essentials', weight: 16 },
      { id: 'rope', name: 'Rope (60m)', category: 'Essentials', weight: 128 },
      { id: 'carabiners', name: 'Carabiners (x6)', category: 'Essentials', weight: 18 },
      // Clothing
      { id: 'base-layer', name: 'Base Layer (Top + Bottom)', category: 'Clothing', weight: 12 },
      { id: 'mid-layer', name: 'Insulation Layer', category: 'Clothing', weight: 16 },
      { id: 'shell', name: 'Shell Jacket + Pants', category: 'Clothing', weight: 24 },
      { id: 'gloves', name: 'Gloves (2 pairs)', category: 'Clothing', weight: 10 },
      { id: 'goggles', name: 'Glacier Glasses / Goggles', category: 'Clothing', weight: 4 },
      { id: 'balaclava', name: 'Balaclava', category: 'Clothing', weight: 3 },
      // Safety
      { id: 'headlamp', name: 'Headlamp + Batteries', category: 'Safety', weight: 6 },
      { id: 'first-aid', name: 'First Aid Kit', category: 'Safety', weight: 12 },
      { id: 'whistle', name: 'Whistle', category: 'Safety', weight: 1 },
      { id: 'sunscreen', name: 'Sunscreen (SPF 50+)', category: 'Safety', weight: 4 },
      { id: 'gps', name: 'GPS Device / Map + Compass', category: 'Safety', weight: 8 },
      // Camping
      { id: 'tent', name: '4-Season Tent', category: 'Camping', weight: 96 },
      { id: 'sleeping-bag', name: 'Sleeping Bag (-20°F)', category: 'Camping', weight: 64 },
      { id: 'pad', name: 'Sleeping Pad', category: 'Camping', weight: 24 },
      { id: 'stove', name: 'Stove + Fuel', category: 'Camping', weight: 24 },
      // Nutrition
      { id: 'water', name: 'Water (2L)', category: 'Nutrition', weight: 68 },
      { id: 'food', name: 'Food (2 days est.)', category: 'Nutrition', weight: 48 },
      { id: 'electrolytes', name: 'Electrolyte Mix', category: 'Nutrition', weight: 4 },
    ]
  },
  {
    id: 'glacier',
    name: 'Glacier Travel',
    items: [
      { id: 'boots', name: 'Mountaineering Boots', category: 'Essentials', weight: 72 },
      { id: 'crampons', name: 'Crampons', category: 'Essentials', weight: 32 },
      { id: 'ice-axe', name: 'Ice Axe', category: 'Essentials', weight: 20 },
      { id: 'helmet', name: 'Climbing Helmet', category: 'Essentials', weight: 14 },
      { id: 'harness', name: 'Harness', category: 'Essentials', weight: 16 },
      { id: 'rope', name: 'Rope (60m)', category: 'Essentials', weight: 128 },
      { id: 'prusiks', name: 'Prusik Cord Set', category: 'Essentials', weight: 6 },
      { id: 'pulleys', name: 'Rescue Pulleys', category: 'Essentials', weight: 8 },
      { id: 'snow-picket', name: 'Snow Pickets (x2)', category: 'Essentials', weight: 32 },
      { id: 'ice-screw', name: 'Ice Screws (x3)', category: 'Essentials', weight: 18 },
      { id: 'base-layer', name: 'Base Layer (Top + Bottom)', category: 'Clothing', weight: 12 },
      { id: 'insulated', name: 'Insulated Jacket', category: 'Clothing', weight: 20 },
      { id: 'shell', name: 'Shell Layer', category: 'Clothing', weight: 24 },
      { id: 'gloves', name: 'Waterproof Gloves', category: 'Clothing', weight: 8 },
      { id: 'gaiters', name: 'Gaiters', category: 'Clothing', weight: 8 },
      { id: 'goggles', name: 'Glacier Glasses', category: 'Clothing', weight: 4 },
      { id: 'headlamp', name: 'Headlamp + Batteries', category: 'Safety', weight: 6 },
      { id: 'first-aid', name: 'First Aid Kit', category: 'Safety', weight: 12 },
      { id: 'gps', name: 'GPS Device', category: 'Safety', weight: 8 },
      { id: 'probe', name: 'Avalanche Probe', category: 'Safety', weight: 12 },
      { id: 'tent', name: '4-Season Tent', category: 'Camping', weight: 96 },
      { id: 'sleeping-bag', name: 'Sleeping Bag (0°F)', category: 'Camping', weight: 48 },
      { id: 'pad', name: 'Sleeping Pad', category: 'Camping', weight: 24 },
      { id: 'water', name: 'Water (3L)', category: 'Nutrition', weight: 102 },
      { id: 'food', name: 'Food (3 days est.)', category: 'Nutrition', weight: 72 },
    ]
  },
  {
    id: 'winter',
    name: 'Winter Ascent',
    items: [
      { id: 'boots', name: 'Double Mountaineering Boots', category: 'Essentials', weight: 96 },
      { id: 'crampons', name: 'Technical Crampons', category: 'Essentials', weight: 36 },
      { id: 'ice-axe', name: 'Ice Axe (x2 — Tools)', category: 'Essentials', weight: 40 },
      { id: 'helmet', name: 'Climbing Helmet', category: 'Essentials', weight: 14 },
      { id: 'harness', name: 'Harness', category: 'Essentials', weight: 16 },
      { id: 'rope', name: 'Rope (60m, dry-treated)', category: 'Essentials', weight: 140 },
      { id: 'snowshoes', name: 'Snowshoes', category: 'Essentials', weight: 64 },
      { id: 'base-layer', name: 'Merino Base Layer', category: 'Clothing', weight: 14 },
      { id: 'mid-layer', name: 'Fleece + Down Mid Layer', category: 'Clothing', weight: 28 },
      { id: 'parka', name: 'Expedition Parka (-40°F)', category: 'Clothing', weight: 48 },
      { id: 'shell-pant', name: 'Insulated Shell Pants', category: 'Clothing', weight: 24 },
      { id: 'gloves', name: 'Gloves (3 pairs)', category: 'Clothing', weight: 16 },
      { id: 'goggles', name: 'Goggles (Anti-fog)', category: 'Clothing', weight: 6 },
      { id: 'face-mask', name: 'Neoprene Face Mask', category: 'Clothing', weight: 3 },
      { id: 'headlamp', name: 'Headlamp + Lithium Batteries', category: 'Safety', weight: 8 },
      { id: 'first-aid', name: 'Cold Weather First Aid Kit', category: 'Safety', weight: 16 },
      { id: 'beacon', name: 'Avalanche Beacon', category: 'Safety', weight: 10 },
      { id: 'shovel', name: 'Avalanche Shovel', category: 'Safety', weight: 24 },
      { id: 'probe', name: 'Avalanche Probe', category: 'Safety', weight: 12 },
      { id: 'gps', name: 'GPS + Satellite Communicator', category: 'Safety', weight: 12 },
      { id: 'tent', name: 'Expedition Tent (4-season)', category: 'Camping', weight: 128 },
      { id: 'sleeping-bag', name: 'Sleeping Bag (-40°F)', category: 'Camping', weight: 96 },
      { id: 'pad', name: 'Double Sleeping Pad', category: 'Camping', weight: 40 },
      { id: 'stove', name: 'Liquid Fuel Stove + Fuel', category: 'Camping', weight: 40 },
      { id: 'water', name: 'Insulated Water Bottles (3L)', category: 'Nutrition', weight: 108 },
      { id: 'food', name: 'High-Cal Food (4 days est.)', category: 'Nutrition', weight: 112 },
      { id: 'thermos', name: 'Thermos', category: 'Nutrition', weight: 16 },
    ]
  },
]
