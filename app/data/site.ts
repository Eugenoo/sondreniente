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
  { id: 'mission',  ico: '🧿', w: 560, h: 560 },
  { id: 'clock',    ico: '⏰', w: 320, h: 420 },
  { id: 'calculator', ico: '🧮', w: 320, h: 450 },
  { id: 'lookbook', ico: '👙', w: 700, h: 600 },
  { id: 'inspo',    ico: '🍬', w: 620, h: 560 },
  { id: 'pictures', ico: '🌊', w: 620, h: 520 },
  { id: 'gaming',   ico: '👾', w: 440, h: 690 },
  { id: 'music',    ico: '💿', w: 520, h: 520 },
  { id: 'paint',    ico: '🖼', w: 680, h: 600 },
  { id: 'green',    ico: '🌴', w: 700, h: 600 },
  { id: 'contact',  ico: '🌎', w: 520, h: 460 }
]
export type RoomId = typeof ROOMS[number]['id']

/* the desktop wallpaper tile (a repeating cloud texture), editable in /admin */
export interface Wallpaper {
  base: string; cloud: string; fx: number; fy: number; octaves: number; seed: number; density: number; cutoff: number; size: number
}
export const DEFAULT_WALLPAPER: Wallpaper = { base: '#3fb8e6', cloud: '#ffffff', fx: 0.012, fy: 0.04, octaves: 3, seed: 4, density: 1.4, cutoff: -0.45, size: 300 }

export function wallpaperStyle(w: Wallpaper) {
  const ch = (i: number) => (parseInt(w.cloud.slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(3)
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w.size}' height='${w.size}'><filter id='w'>`
    + `<feTurbulence type='fractalNoise' baseFrequency='${w.fx} ${w.fy}' numOctaves='${w.octaves}' seed='${w.seed}' stitchTiles='stitch'/>`
    + `<feColorMatrix values='0 0 0 0 ${ch(0)}  0 0 0 0 ${ch(1)}  0 0 0 0 ${ch(2)}  0 0 0 ${w.density} ${w.cutoff}'/></filter>`
    + `<rect width='100%' height='100%' filter='url(#w)'/></svg>`
  return { backgroundColor: w.base, backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, backgroundSize: `${w.size}px ${w.size}px` }
}

/* site fonts (headings + text), editable in /admin; each family is declared in assets/css */
const R95_SIZES = [[8, 13], [10, 16], [12, 20], [14, 24], [18, 29], [24, 37]]
export const FONTS: { id: string; label: string; family: string }[] = [
  { id: 'win2000', label: 'Windows 2000', family: "'Windows 2000'" },
  { id: 'winxp', label: 'Windows 2000 & XP', family: "'Windows XP'" },
  { id: 'mssans', label: 'MS Sans Serif (TTF)', family: "'MS Sans Serif'" },
  { id: 'times', label: 'Times New Roman', family: "'Times New Roman'" },
  ...[['sans-serif', 'R95 Sans Serif', 'R95 Sans Serif'], ['sans-serif-hires', 'R95 Sans Serif HiRes', 'R95 Sans Serif HiRes'],
    ['serif', 'R95 Serif', 'R95 Serif'], ['serif-hires', 'R95 Serif HiRes', 'R95 Serif HiRes']]
    .flatMap(([id, label, fam]) => R95_SIZES.map(([pt, px]) => ({ id: `${id}-${pt}`, label: `${label} ${pt}pt (${px}px)`, family: `'${fam} ${pt}pt'` })))
]
export interface Fonts { display: string; body: string; textColor: string; headColor: string; deskColor: string; brandColor: string }
export const DEFAULT_FONTS: Fonts = { display: 'win2000', body: 'win2000', textColor: '#0d1240', headColor: '#1b2bb8', deskColor: '#ffffff', brandColor: '#000000' }
const stack = (id: string) => `${(FONTS.find(f => f.id === id) ?? FONTS[0]).family},Tahoma,sans-serif`
export const fontStyle = (f: Fonts) => ({
  '--display': stack(f.display), '--body': stack(f.body),
  '--text-color': f.textColor, '--head-color': f.headColor, '--desk-color': f.deskColor, '--brand-color': f.brandColor
})

export interface Config {
  email: string
  instagram: string
  phone: string
  spotify: string
  circumference: number
  lookbookYears: number[]
  wallpaper: Wallpaper
  fonts: Fonts
}
/* a product as the API sends it: colors are keys of COL */
export interface ProductRow {
  id: string; name: string; price: number; stock: number | null
  c1: string; c2: string; c3: string; pattern: string; image: string | null
}
export interface SiteData { config: Config; products: ProductRow[] }
