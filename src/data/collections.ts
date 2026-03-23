export interface SummitCollection {
  id: string
  name: string
  description: string
  mountainIds: string[]
}

export const COLLECTIONS: SummitCollection[] = [
  {
    id: 'seven-summits-messner',
    name: 'Seven Summits',
    description: 'The Messner list of the highest peak on each continent.',
    mountainIds: ['everest', 'aconcagua', 'denali', 'kilimanjaro', 'elbrus', 'vinson', 'puncak-jaya'],
  },
  {
    id: 'cascades-circuit',
    name: 'Cascades Circuit',
    description: 'A run through the best-known volcanoes of the Cascade Range.',
    mountainIds: ['rainier', 'shasta', 'hood', 'baker', 'lassen'],
  },
  {
    id: 'alps-classics',
    name: 'Alps Classics',
    description: 'The iconic giants and technical legends of the Alps.',
    mountainIds: ['montblanc', 'monte-rosa', 'matterhorn', 'grossglockner', 'gran-paradiso', 'jungfrau', 'eiger'],
  },
  {
    id: 'death-zone-legends',
    name: 'Death Zone Legends',
    description: 'A curated set of the world’s most storied 8,000-meter peaks.',
    mountainIds: ['everest', 'k2', 'kangchenjunga', 'lhotse', 'makalu', 'cho-oyu', 'annapurna'],
  },
  {
    id: 'twenty-k-club',
    name: '20K Club',
    description: 'Major peaks that break the 20,000 foot threshold.',
    mountainIds: [
      'everest', 'k2', 'kangchenjunga', 'lhotse', 'makalu', 'cho-oyu', 'dhaulagiri', 'manaslu',
      'nanga-parbat', 'annapurna', 'gasherbrum1', 'broad-peak', 'shishapangma', 'ama-dablam',
      'island-peak', 'aconcagua', 'ojos-del-salado', 'huascaran', 'illimani', 'chimborazo', 'sajama', 'denali',
    ],
  },
  {
    id: 'ring-of-fire',
    name: 'Ring of Fire',
    description: 'Volcanic summits from the Pacific Rim and beyond.',
    mountainIds: ['rainier', 'shasta', 'hood', 'baker', 'lassen', 'fuji', 'cotopaxi', 'ojos-del-salado', 'kilimanjaro'],
  },
]
