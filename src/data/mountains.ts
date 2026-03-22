export interface Mountain {
  id: string
  name: string
  lat: number
  lng: number
  elevation: number
  description: string
  range: string
  continent: string
  badgeUrl?: string
}

export const MOUNTAINS: Mountain[] = [
  // ═══════════════════════════════════════════════
  // HIMALAYA & KARAKORAM (Asia)
  // ═══════════════════════════════════════════════
  { id: 'everest', name: 'Mount Everest', lat: 27.9881, lng: 86.9250, elevation: 29032, range: 'Himalaya', continent: 'Asia', badgeUrl: '/assets/badges/everest.jpg', description: 'Earth\'s highest mountain above sea level, on the Nepal–China border.' },
  { id: 'k2', name: 'K2', lat: 35.8800, lng: 76.5133, elevation: 28251, range: 'Karakoram', continent: 'Asia', badgeUrl: '/assets/badges/k2.jpg', description: 'The second-highest mountain on Earth, known as the Savage Mountain.' },
  { id: 'kangchenjunga', name: 'Kangchenjunga', lat: 27.7025, lng: 88.1475, elevation: 28169, range: 'Himalaya', continent: 'Asia', description: 'The third highest mountain in the world, on the India–Nepal border.' },
  { id: 'lhotse', name: 'Lhotse', lat: 27.9617, lng: 86.9333, elevation: 27940, range: 'Himalaya', continent: 'Asia', description: 'The fourth highest mountain, connected to Everest via the South Col.' },
  { id: 'makalu', name: 'Makalu', lat: 27.8897, lng: 87.0886, elevation: 27838, range: 'Himalaya', continent: 'Asia', description: 'A massive isolated peak shaped like a four-sided pyramid.' },
  { id: 'cho-oyu', name: 'Cho Oyu', lat: 28.0942, lng: 86.6608, elevation: 26864, range: 'Himalaya', continent: 'Asia', description: 'The sixth highest mountain, considered the easiest 8,000er.' },
  { id: 'dhaulagiri', name: 'Dhaulagiri I', lat: 28.6967, lng: 83.4875, elevation: 26795, range: 'Himalaya', continent: 'Asia', description: 'The seventh highest mountain, its name means White Beautiful Mountain.' },
  { id: 'manaslu', name: 'Manaslu', lat: 28.5497, lng: 84.5597, elevation: 26781, range: 'Himalaya', continent: 'Asia', description: 'The eighth highest mountain, the Mountain of the Spirit.' },
  { id: 'nanga-parbat', name: 'Nanga Parbat', lat: 35.2378, lng: 74.5892, elevation: 26660, range: 'Himalaya', continent: 'Asia', description: 'The ninth highest mountain, known as the Killer Mountain.' },
  { id: 'annapurna', name: 'Annapurna I', lat: 28.5961, lng: 83.8203, elevation: 26545, range: 'Himalaya', continent: 'Asia', description: 'The tenth highest and statistically the most dangerous 8,000er.' },
  { id: 'gasherbrum1', name: 'Gasherbrum I', lat: 35.7244, lng: 76.6961, elevation: 26510, range: 'Karakoram', continent: 'Asia', description: 'Hidden Peak, the 11th highest mountain in the world.' },
  { id: 'broad-peak', name: 'Broad Peak', lat: 35.8117, lng: 76.5653, elevation: 26414, range: 'Karakoram', continent: 'Asia', description: 'Named for its broad, flat summit plateau spanning 1.5 km.' },
  { id: 'shishapangma', name: 'Shishapangma', lat: 28.3528, lng: 85.7797, elevation: 26335, range: 'Himalaya', continent: 'Asia', description: 'The 14th highest and the only 8,000er entirely within Tibet.' },
  { id: 'ama-dablam', name: 'Ama Dablam', lat: 27.8614, lng: 86.8611, elevation: 22349, range: 'Himalaya', continent: 'Asia', description: 'Known as the Matterhorn of the Himalayas for its striking profile.' },
  { id: 'island-peak', name: 'Island Peak', lat: 27.9089, lng: 86.9356, elevation: 20305, range: 'Himalaya', continent: 'Asia', description: 'A popular trekking peak near Everest Base Camp.' },

  // ═══════════════════════════════════════════════
  // ANDES (South America)
  // ═══════════════════════════════════════════════
  { id: 'aconcagua', name: 'Aconcagua', lat: -32.6532, lng: -70.0109, elevation: 22837, range: 'Andes', continent: 'South America', badgeUrl: '/assets/badges/aconcagua.jpg', description: 'The highest mountain outside Asia and highest in the Americas.' },
  { id: 'ojos-del-salado', name: 'Ojos del Salado', lat: -27.1094, lng: -68.5411, elevation: 22615, range: 'Andes', continent: 'South America', description: 'The highest active volcano in the world, Argentina–Chile border.' },
  { id: 'huascaran', name: 'Huascarán', lat: -9.1223, lng: -77.6049, elevation: 22205, range: 'Andes', continent: 'South America', description: 'The highest mountain in Peru and the tropical Andes.' },
  { id: 'illimani', name: 'Illimani', lat: -16.6534, lng: -67.7746, elevation: 21122, range: 'Andes', continent: 'South America', description: 'A massive peak overlooking La Paz, Bolivia.' },
  { id: 'chimborazo', name: 'Chimborazo', lat: -1.4692, lng: -78.8175, elevation: 20548, range: 'Andes', continent: 'South America', description: 'The farthest point from Earth\'s center due to equatorial bulge.' },
  { id: 'cotopaxi', name: 'Cotopaxi', lat: -0.6837, lng: -78.4371, elevation: 19347, range: 'Andes', continent: 'South America', description: 'One of the highest active volcanoes in the world, in Ecuador.' },
  { id: 'sajama', name: 'Sajama', lat: -18.1050, lng: -68.8839, elevation: 21463, range: 'Andes', continent: 'South America', description: 'The highest peak in Bolivia, an extinct stratovolcano.' },
  { id: 'misti', name: 'El Misti', lat: -16.2944, lng: -71.4097, elevation: 19101, range: 'Andes', continent: 'South America', description: 'A symmetrical stratovolcano overlooking Arequipa, Peru.' },
  { id: 'fitz-roy', name: 'Fitz Roy', lat: -49.2716, lng: -73.0428, elevation: 11171, range: 'Andes', continent: 'South America', description: 'An iconic Patagonian granite spire, among the most technical climbs.' },
  { id: 'osorno', name: 'Volcán Osorno', lat: -41.1050, lng: -72.1531, elevation: 8701, range: 'Andes', continent: 'South America', description: 'A perfectly conical snow-capped volcano in Chilean Lake District.' },

  // ═══════════════════════════════════════════════
  // AFRICA
  // ═══════════════════════════════════════════════
  { id: 'kilimanjaro', name: 'Mount Kilimanjaro', lat: -3.0674, lng: 37.3556, elevation: 19341, range: 'East African', continent: 'Africa', description: 'The highest mountain in Africa, a dormant volcano in Tanzania.' },
  { id: 'mount-kenya', name: 'Mount Kenya', lat: -0.1522, lng: 37.3083, elevation: 17057, range: 'East African', continent: 'Africa', description: 'The second-highest mountain in Africa, an extinct volcano.' },
  { id: 'rwenzori', name: 'Mount Stanley', lat: 0.3858, lng: 29.8719, elevation: 16763, range: 'Rwenzori', continent: 'Africa', description: 'The third highest mountain in Africa, the Mountains of the Moon.' },
  { id: 'meru', name: 'Mount Meru', lat: -3.2458, lng: 36.7519, elevation: 14968, range: 'East African', continent: 'Africa', description: 'The second highest mountain in Tanzania and a popular acclimatization climb.' },
  { id: 'ras-dashen', name: 'Ras Dashen', lat: 13.2400, lng: 38.3733, elevation: 14872, range: 'Simien', continent: 'Africa', description: 'The highest mountain in Ethiopia, in the Simien Mountains.' },
  { id: 'toubkal', name: 'Jebel Toubkal', lat: 31.0597, lng: -7.9153, elevation: 13671, range: 'Atlas', continent: 'Africa', description: 'The highest peak in North Africa and the Atlas Mountains.' },

  // ═══════════════════════════════════════════════
  // EUROPE
  // ═══════════════════════════════════════════════
  { id: 'montblanc', name: 'Mont Blanc', lat: 45.8326, lng: 6.8652, elevation: 15774, range: 'Alps', continent: 'Europe', description: 'The highest mountain in the Alps and Western Europe.' },
  { id: 'monte-rosa', name: 'Monte Rosa', lat: 45.9368, lng: 7.8667, elevation: 15203, range: 'Alps', continent: 'Europe', description: 'The second highest summit of the Alps, on the Swiss-Italian border.' },
  { id: 'matterhorn', name: 'Matterhorn', lat: 45.9764, lng: 7.6586, elevation: 14692, range: 'Alps', continent: 'Europe', description: 'One of the most iconic and recognized mountain peaks in the world.' },
  { id: 'elbrus', name: 'Mount Elbrus', lat: 43.3499, lng: 42.4453, elevation: 18510, range: 'Caucasus', continent: 'Europe', description: 'The highest mountain in Europe, a dormant volcano in Russia.' },
  { id: 'kazbek', name: 'Mount Kazbek', lat: 42.6854, lng: 44.5142, elevation: 16512, range: 'Caucasus', continent: 'Europe', description: 'A dormant stratovolcano in the Caucasus range, Georgia.' },
  { id: 'grossglockner', name: 'Grossglockner', lat: 47.0742, lng: 12.6947, elevation: 12461, range: 'Alps', continent: 'Europe', description: 'The highest mountain in Austria.' },
  { id: 'gran-paradiso', name: 'Gran Paradiso', lat: 45.5183, lng: 7.2667, elevation: 13323, range: 'Alps', continent: 'Europe', description: 'The highest mountain entirely within Italy.' },
  { id: 'jungfrau', name: 'Jungfrau', lat: 46.5367, lng: 7.9622, elevation: 13642, range: 'Alps', continent: 'Europe', description: 'One of the main summits of the Bernese Alps.' },
  { id: 'eiger', name: 'Eiger', lat: 46.5775, lng: 8.0053, elevation: 13015, range: 'Alps', continent: 'Europe', description: 'Famous for its deadly north face, one of the great north faces of the Alps.' },
  { id: 'olympus', name: 'Mount Olympus', lat: 40.0858, lng: 22.3583, elevation: 9573, range: 'Olympus', continent: 'Europe', description: 'The highest mountain in Greece, home of the ancient Greek gods.' },

  // ═══════════════════════════════════════════════
  // NORTH AMERICA — Rockies & Cascades
  // ═══════════════════════════════════════════════
  { id: 'denali', name: 'Denali', lat: 63.0695, lng: -151.0074, elevation: 20310, range: 'Alaska', continent: 'North America', description: 'The highest peak in North America, formerly Mount McKinley.' },
  { id: 'logan', name: 'Mount Logan', lat: 60.5672, lng: -140.4055, elevation: 19551, range: 'Saint Elias', continent: 'North America', description: 'The highest mountain in Canada and second highest in North America.' },
  { id: 'orizaba', name: 'Pico de Orizaba', lat: 19.0303, lng: -97.2681, elevation: 18491, range: 'Trans-Mexican', continent: 'North America', description: 'The highest mountain in Mexico and third highest in North America.' },
  { id: 'st-elias', name: 'Mount Saint Elias', lat: 60.2931, lng: -140.9264, elevation: 18009, range: 'Saint Elias', continent: 'North America', description: 'Straddles the Alaska-Yukon border, one of the tallest coastal mountains.' },
  { id: 'popocatepetl', name: 'Popocatépetl', lat: 19.0225, lng: -98.6278, elevation: 17802, range: 'Trans-Mexican', continent: 'North America', description: 'An active stratovolcano visible from Mexico City.' },
  { id: 'foraker', name: 'Mount Foraker', lat: 62.9614, lng: -151.3997, elevation: 17400, range: 'Alaska', continent: 'North America', description: 'The second highest peak in the Alaska Range, Denali\'s neighbor.' },
  { id: 'iztaccihuatl', name: 'Iztaccíhuatl', lat: 19.1789, lng: -98.6417, elevation: 17159, range: 'Trans-Mexican', continent: 'North America', description: 'The Sleeping Woman, third highest peak in Mexico.' },
  { id: 'whitney', name: 'Mount Whitney', lat: 36.5786, lng: -118.2920, elevation: 14505, range: 'Sierra Nevada', continent: 'North America', description: 'The highest peak in the contiguous United States.' },
  { id: 'elbert', name: 'Mount Elbert', lat: 39.1178, lng: -106.4454, elevation: 14440, range: 'Rocky Mountains', continent: 'North America', description: 'The highest peak in the Rocky Mountains of North America.' },
  { id: 'massive', name: 'Mount Massive', lat: 39.1875, lng: -106.4757, elevation: 14428, range: 'Rocky Mountains', continent: 'North America', description: 'Known for its massive broad profile, more area above 14,000 ft than any other.' },
  { id: 'rainier', name: 'Mount Rainier', lat: 46.8523, lng: -121.7603, elevation: 14411, range: 'Cascades', continent: 'North America', description: 'A large active stratovolcano in the Cascade Range of the Pacific Northwest.' },
  { id: 'shasta', name: 'Mount Shasta', lat: 41.4092, lng: -122.1949, elevation: 14179, range: 'Cascades', continent: 'North America', description: 'A potentially active volcano at the southern end of the Cascade Range.' },
  { id: 'pikes', name: 'Pikes Peak', lat: 38.8409, lng: -105.0423, elevation: 14115, range: 'Rocky Mountains', continent: 'North America', description: 'The highest summit of the southern Front Range of the Rocky Mountains.' },
  { id: 'gannett', name: 'Gannett Peak', lat: 43.1869, lng: -109.6542, elevation: 13810, range: 'Wind River', continent: 'North America', description: 'The highest peak in Wyoming, located in the remote Wind River Range.' },
  { id: 'grand-teton', name: 'Grand Teton', lat: 43.7410, lng: -110.8023, elevation: 13775, range: 'Teton', continent: 'North America', description: 'The highest point of the Teton Range, and the second highest peak in Wyoming.' },
  { id: 'kings', name: 'Kings Peak', lat: 40.7684, lng: -110.3708, elevation: 13528, range: 'Uinta', continent: 'North America', description: 'The highest peak in Utah, located in the Uinta Mountains.' },
  { id: 'boundary', name: 'Boundary Peak', lat: 37.8461, lng: -118.2557, elevation: 13147, range: 'White Mountains', continent: 'North America', description: 'The highest peak in Nevada, located on the California border.' },
  { id: 'borah', name: 'Borah Peak', lat: 44.1374, lng: -113.7811, elevation: 12662, range: 'Lost River', continent: 'North America', description: 'The highest peak in Idaho, located in the Lost River Range.' },
  { id: 'humphreys', name: 'Mount Humphreys', lat: 35.3464, lng: -111.6780, elevation: 12633, range: 'San Francisco Peaks', continent: 'North America', description: 'The highest natural point in Arizona, within the Kachina Peaks Wilderness.' },
  { id: 'hood', name: 'Mount Hood', lat: 45.3736, lng: -121.6960, elevation: 11249, range: 'Cascades', continent: 'North America', description: 'A potentially active stratovolcano in northern Oregon.' },
  { id: 'baker', name: 'Mount Baker', lat: 48.7767, lng: -121.8144, elevation: 10781, range: 'Cascades', continent: 'North America', description: 'An active glaciated stratovolcano in the North Cascades.' },
  { id: 'lassen', name: 'Lassen Peak', lat: 40.4880, lng: -121.5050, elevation: 10457, range: 'Cascades', continent: 'North America', description: 'The southernmost active volcano in the Cascade Range.' },

  // ═══════════════════════════════════════════════
  // ASIA (non-Himalaya)
  // ═══════════════════════════════════════════════
  { id: 'fuji', name: 'Mount Fuji', lat: 35.3606, lng: 138.7274, elevation: 12388, range: 'Fuji Volcanic', continent: 'Asia', description: 'The highest mountain in Japan, an active stratovolcano.' },
  { id: 'damavand', name: 'Mount Damavand', lat: 35.9513, lng: 52.1092, elevation: 18406, range: 'Alborz', continent: 'Asia', description: 'The highest volcano in Asia, a dormant stratovolcano in Iran.' },
  { id: 'ararat', name: 'Mount Ararat', lat: 39.7019, lng: 44.2983, elevation: 16854, range: 'Armenian Highland', continent: 'Asia', description: 'The highest peak in Turkey, a legendary landing place of Noah\'s Ark.' },
  { id: 'belukha', name: 'Mount Belukha', lat: 49.8078, lng: 86.5894, elevation: 14783, range: 'Altai', continent: 'Asia', description: 'The highest peak of the Altai Mountains in Russia.' },
  { id: 'kinabalu', name: 'Mount Kinabalu', lat: 6.0753, lng: 116.5583, elevation: 13435, range: 'Crocker', continent: 'Asia', description: 'The highest mountain in Borneo and Malaysia.' },
  { id: 'jade-mountain', name: 'Jade Mountain', lat: 23.4700, lng: 120.9572, elevation: 12966, range: 'Yushan', continent: 'Asia', description: 'The highest mountain in Taiwan.' },

  // ═══════════════════════════════════════════════
  // OCEANIA & ANTARCTICA
  // ═══════════════════════════════════════════════
  { id: 'puncak-jaya', name: 'Puncak Jaya', lat: -4.0833, lng: 137.1833, elevation: 16024, range: 'Sudirman', continent: 'Oceania', description: 'The highest mountain in Oceania, in Papua, Indonesia.' },
  { id: 'wilhelm', name: 'Mount Wilhelm', lat: -5.7800, lng: 145.0300, elevation: 14793, range: 'Bismarck', continent: 'Oceania', description: 'The highest mountain in Papua New Guinea.' },
  { id: 'cook', name: 'Aoraki / Mount Cook', lat: -43.5950, lng: 170.1418, elevation: 12218, range: 'Southern Alps', continent: 'Oceania', description: 'The highest mountain in New Zealand.' },
  { id: 'vinson', name: 'Vinson Massif', lat: -78.5254, lng: -85.6171, elevation: 16050, range: 'Sentinel', continent: 'Antarctica', description: 'The highest mountain in Antarctica.' },
  { id: 'kosciuszko', name: 'Mount Kosciuszko', lat: -36.4564, lng: 148.2632, elevation: 7310, range: 'Snowy Mountains', continent: 'Oceania', description: 'The highest mountain on mainland Australia.' },
]
