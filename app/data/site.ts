export const COL = {
  sky: '#8fd9f5', turq: '#19c9c0', blue: '#2f6fe0', ultra: '#1b2bb8', white: '#ffffff',
  pink: '#ff77c0', green: '#3dd68c', gray: '#c9d0dc', violet: '#8b5cf6'
}
export const TINTS = ['#e6f7fd', '#e3fbf8', '#ffe6f4', '#efe9ff']

export const TRACKS: [string, string][] = [
  ['Moby', 'Porcelain'], ['Moby', 'Natural Blues'],
  ['Moby', 'Why Does My Heart Feel So Bad?'], ['Jan Hammer', 'Crockett’s Theme']
]

export const ROOMS = [
  { id: 'shopping', ico: '👛', w: 800, h: 640 },
  { id: 'about',    ico: '🐬', w: 560, h: 560 },
  { id: 'lookbook', ico: '👙', w: 700, h: 600 },
  { id: 'music',    ico: '💿', w: 520, h: 520 },
  { id: 'gaming',   ico: '👾', w: 440, h: 690 },
  { id: 'green',    ico: '🌴', w: 700, h: 600 },
  { id: 'pink',     ico: '💕', w: 700, h: 600 },
  { id: 'inspo',    ico: '🍬', w: 620, h: 560 },
  { id: 'paint',    ico: '🖼', w: 680, h: 600 },
  { id: 'pictures', ico: '🌊', w: 620, h: 520 },
  { id: 'mission',  ico: '🧿', w: 560, h: 560 },
  { id: 'contact',  ico: '🌎', w: 520, h: 460 }
]
export type RoomId = typeof ROOMS[number]['id']

export interface Config {
  email: string
  instagram: string
  phone: string
  spotify: string
  circumference: number
  lookbookYears: number[]
}
/* a product as the API sends it: colors are keys of COL */
export interface ProductRow {
  id: string; name: string; price: number; stock: number | null
  c1: string; c2: string; c3: string; pattern: string; image: string | null
}
export interface SiteData { config: Config; products: ProductRow[] }
