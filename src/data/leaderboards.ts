import { MOUNTAINS } from './mountains'

export interface LeaderboardEntry {
  id: string
  name: string
  country: string
  countryCode: string
  avatar: string
  value: string | number
  date: string
  verified: boolean
}

export const GLOBAL_LEADERBOARDS: Record<string, { title: string, description: string, entries: LeaderboardEntry[] }> = {
  most_summits: {
    title: 'Most Peaks Summited (All-Time)',
    description: 'The legends with the highest lifetime count of successful major summits.',
    entries: [
      { id: '1', name: 'Kami Rita Sherpa', country: 'Nepal', countryCode: 'NP', avatar: 'https://i.pravatar.cc/150?u=kami', value: 30, date: 'May 2024', verified: true },
      { id: '2', name: 'Pasang Dawa Sherpa', country: 'Nepal', countryCode: 'NP', avatar: 'https://i.pravatar.cc/150?u=pasang', value: 27, date: 'May 2023', verified: true },
      { id: '3', name: 'Kenton Cool', country: 'United Kingdom', countryCode: 'GB', avatar: 'https://i.pravatar.cc/150?u=kenton', value: 18, date: 'May 2024', verified: true },
      { id: '3b', name: 'Dave Hahn', country: 'USA', countryCode: 'US', avatar: 'https://i.pravatar.cc/150?u=dave', value: 15, date: 'May 2013', verified: true },
    ]
  },
  seven_summits: {
    title: 'Speed Run: The Seven Summits',
    description: 'Fastest completion of the highest peak on every continent.',
    entries: [
      { id: '4', name: 'Colin O\'Brady', country: 'USA', countryCode: 'US', avatar: 'https://i.pravatar.cc/150?u=colin', value: '131 Days', date: 'May 2016', verified: true },
      { id: '5', name: 'Vern Tejas', country: 'USA', countryCode: 'US', avatar: 'https://i.pravatar.cc/150?u=vern', value: '134 Days', date: 'May 2010', verified: true },
      { id: '6', name: 'Ian McKeever', country: 'Ireland', countryCode: 'IE', avatar: 'https://i.pravatar.cc/150?u=ian', value: '156 Days', date: 'May 2007', verified: true },
    ]
  },
  fourteen_peaks: {
    title: 'Speed Run: The 14 Eight-Thousanders',
    description: 'Fastest ascent of the 14 highest mountains in the world (8,000m+).',
    entries: [
      { id: '8', name: 'Kristin Harila', country: 'Norway', countryCode: 'NO', avatar: 'https://i.pravatar.cc/150?u=kristin', value: '92 Days', date: 'Jul 2023', verified: true },
      { id: '7', name: 'Nirmal Purja', country: 'Nepal', countryCode: 'NP', avatar: 'https://i.pravatar.cc/150?u=nims', value: '189 Days', date: 'Oct 2019', verified: true },
      { id: '9', name: 'Kim Chang-ho', country: 'South Korea', countryCode: 'KR', avatar: 'https://i.pravatar.cc/150?u=kim', value: '7 Yrs, 10 Mos', date: 'May 2013', verified: true },
    ]
  },
  endurance: {
    title: 'Endurance Rankings (Total Vert)',
    description: 'Most total vertical elevation gained over a lifetime career.',
    entries: [
      { id: '10', name: 'Kilian Jornet', country: 'Spain', countryCode: 'ES', avatar: 'https://i.pravatar.cc/150?u=kilian', value: '820,000 ft', date: 'All-Time', verified: true },
      { id: '11', name: 'Ueli Steck', country: 'Switzerland', countryCode: 'CH', avatar: 'https://i.pravatar.cc/150?u=ueli', value: '745,000 ft', date: 'All-Time', verified: true },
      { id: '12', name: 'Ed Viesturs', country: 'USA', countryCode: 'US', avatar: 'https://i.pravatar.cc/150?u=ed', value: '690,000 ft', date: 'All-Time', verified: true },
    ]
  },
  winter_8000: {
    title: 'Winter Ascents (8000m+)',
    description: 'The toughest climbers who conquered the death zone during extreme Himalayan winters.',
    entries: [
      { id: '13', name: 'Krzysztof Wielicki', country: 'Poland', countryCode: 'PL', avatar: 'https://i.pravatar.cc/150?u=krzysztof', value: 3, date: 'Winter 1996', verified: true },
      { id: '14', name: 'Simone Moro', country: 'Italy', countryCode: 'IT', avatar: 'https://i.pravatar.cc/150?u=simone', value: 4, date: 'Winter 2016', verified: true },
      { id: '15', name: 'Denis Urubko', country: 'Russia', countryCode: 'RU', avatar: 'https://i.pravatar.cc/150?u=denis', value: 2, date: 'Winter 2011', verified: true },
      { id: '16', name: 'Gelje Sherpa', country: 'Nepal', countryCode: 'NP', avatar: 'https://i.pravatar.cc/150?u=gelje', value: 1, date: 'Winter 2021', verified: true },
    ]
  },
  volcanic_seven: {
    title: 'Volcanic Seven Summits',
    description: 'Fastest ascent of the highest volcanoes on all seven continents.',
    entries: [
      { id: '17', name: 'Dan Bull', country: 'Australia', countryCode: 'AU', avatar: 'https://i.pravatar.cc/150?u=dan', value: '117 Days', date: 'Dec 2018', verified: true },
      { id: '18', name: 'Francois-Guy Thiry', country: 'France', countryCode: 'FR', avatar: 'https://i.pravatar.cc/150?u=francois', value: '4 Years', date: '2010', verified: true },
      { id: '19', name: 'Mario Trimeri', country: 'Italy', countryCode: 'IT', avatar: 'https://i.pravatar.cc/150?u=mario', value: '6 Years', date: '2014', verified: true },
    ]
  }
}

// Simple seeded random to ensure consistent mock data per mountain
function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

const FIRST_NAMES = ['Alex', 'Sarah', 'Juan', 'Yuki', 'Lars', 'Mingma', 'Nima', 'Anna', 'Carlos', 'Elena', 'David', 'Sophie', 'Tashi', 'Pasang', 'Pemba']
const LAST_NAMES = ['Honnold', 'Sherpa', 'Gomez', 'Tanaka', 'Muller', 'Purja', 'Smith', 'Rossi', 'Kim', 'Johansen', 'Alvarez', 'Weber', 'Norgay']
const COUNTRIES = [['US','USA'], ['NP','Nepal'], ['ES','Spain'], ['JP','Japan'], ['CH','Switzerland'], ['GB','United Kingdom'], ['IT','Italy'], ['KR','South Korea'], ['NO','Norway'], ['DE','Germany'], ['CA','Canada'], ['CL','Chile']]

export function getMountainLeaderboard(mountainId: string, category: 'fkt' | 'most_ascents'): LeaderboardEntry[] {
  // Use mountainId char codes to consistently seed the generator
  let seed = 0;
  for (let i = 0; i < mountainId.length; i++) seed += mountainId.charCodeAt(i)
  seed += category === 'fkt' ? 140 : 250 // Separate seeds for different categories
  
  const rand = mulberry32(seed)
  const results: LeaderboardEntry[] = []
  
  const numEntries = Math.floor(rand() * 4) + 3 // 3 to 6 entries
  
  // Base times/counts based on elevation (higher = longer time / fewer ascents)
  const mountain = MOUNTAINS.find(m => m.id === mountainId)
  const isHighAltitude = mountain ? mountain.elevation > 26000 : false
  
  let currentFktH = isHighAltitude ? Math.floor(rand() * 20) + 12 : Math.floor(rand() * 8) + 3
  let currentFktM = Math.floor(rand() * 59)
  
  let currentAscents = isHighAltitude ? Math.floor(rand() * 10) + 5 : Math.floor(rand() * 30) + 10
  
  for (let i = 0; i < numEntries; i++) {
    const fn = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)]
    const ln = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)]
    const c = COUNTRIES[Math.floor(rand() * COUNTRIES.length)]
    
    let val: string | number;
    if (category === 'fkt') {
      currentFktH += Math.floor(rand() * 3) // Time gets slower for lower ranks
      currentFktM += Math.floor(rand() * 40)
      if (currentFktM > 59) { currentFktH++; currentFktM -= 60 }
      val = `${currentFktH}h ${currentFktM.toString().padStart(2,'0')}m`
    } else {
      currentAscents -= Math.floor(rand() * 3) + 1 // Count gets smaller for lower ranks
      if (currentAscents < 1) currentAscents = 1
      val = currentAscents
    }
    
    results.push({
      id: `${mountainId}-${category}-${i}`,
      name: `${fn} ${ln}`,
      countryCode: c[0],
      country: c[1],
      avatar: `https://i.pravatar.cc/150?u=${fn}${ln}${seed}`,
      value: val,
      date: `202${Math.floor(rand() * 4)}-${(Math.floor(rand() * 12) + 1).toString().padStart(2,'0')}-15`,
      verified: rand() > 0.1
    })
  }
  
  return results
}
