/** Skice uz rečenicu: ključ se sprema u CMS, a crta ga components/home/Drawing.tsx. */
export const DRAWINGS = {
  parcel: 'Samo čestica',
  subdivision: 'Čestica podijeljena na dvije',
  boundary: 'Nejasna međa',
  areas: 'Površine koje se ne slažu',
  unregistered: 'Kuća koje nema na planu',
  extension: 'Kuća s dogradnjom',
  sale: 'Cijela čestica s kućom',
  flats: 'Zgrada podijeljena na stanove',
  floorplan: 'Zgrada s izmjerama',
  topography: 'Teren s visinama',
  setout: 'Označen položaj buduće zgrade',
  utilities: 'Vodovi do kuće',
  asbuilt: 'Izgrađena zgrada i udaljenosti od međa',
} as const

export type DrawingKey = keyof typeof DRAWINGS

export const DEFAULT_DRAWING: DrawingKey = 'parcel'
