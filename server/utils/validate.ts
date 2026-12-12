import { FONTS, DEFAULT_FONTS } from '../../app/data/site'
const COLORS = ['sky', 'turq', 'blue', 'ultra', 'white', 'pink', 'green', 'gray', 'violet']
const PATTERNS = ['stripes', 'dots', 'waves', 'half']
const bad = (msg: string) => createError({ statusCode: 400, statusMessage: msg })

const str = (v: unknown, name: string, max: number, required = false) => {
  const s = typeof v === 'string' ? v.trim() : ''
  if (required && !s) throw bad(`${name} is required`)
  if (s.length > max) throw bad(`${name} is too long`)
  return s
}
const int = (v: unknown, name: string, min: number, max: number) => {
  const n = Number(v)
  if (!Number.isInteger(n) || n < min || n > max) throw bad(`${name} must be a whole number from ${min} to ${max}`)
  return n
}
const oneOf = (v: unknown, list: string[], name: string) => {
  if (typeof v !== 'string' || !list.includes(v)) throw bad(`${name} is not valid`)
  return v
}

/* a photo is either empty or one of our own uploads */
function parseImage(v: unknown) {
  if (v === null || v === undefined || v === '') return null
  if (typeof v !== 'string' || !/^\/uploads\/[a-f0-9]{16}\.(webp|png|jpg)$/.test(v)) throw bad('photo is not valid')
  return v
}

export function parseProduct(b: any) {
  const stock = b?.stock === null || b?.stock === '' || b?.stock === undefined ? null : int(b.stock, 'stock', 0, 100000)
  return {
    name: str(b?.name, 'name', 60, true),
    price: int(b?.price, 'price', 0, 100000),
    stock,
    c1: oneOf(b?.c1, COLORS, 'color 1'),
    c2: oneOf(b?.c2, COLORS, 'color 2'),
    c3: oneOf(b?.c3, COLORS, 'color 3'),
    pattern: oneOf(b?.pattern, PATTERNS, 'pattern'),
    image: parseImage(b?.image)
  }
}

export function parseSettings(b: any) {
  const spotify = str(b?.spotify, 'spotify link', 300)
  if (spotify && !/^https?:\/\//i.test(spotify)) throw bad('spotify link must start with http:// or https://')
  const years = Array.isArray(b?.lookbookYears) ? b.lookbookYears.map((y: unknown) => int(y, 'lookbook year', 1990, 2100)) : null
  if (!years || !years.length) throw bad('add at least one lookbook year')
  const email = str(b?.email, 'email', 120, true)
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) throw bad('email is not valid')
  return {
    email,
    instagram: str(b?.instagram, 'instagram', 60, true).replace(/^@/, '').replace(/[^\w.]/g, ''),
    phone: str(b?.phone, 'phone', 40),
    spotify,
    circumference: String(int(b?.circumference, 'circumference', 30, 90)),
    lookbookYears: JSON.stringify([...new Set<number>(years)].sort())
  }
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'hat'

const DEFAULT_WALLPAPER = { base: '#3fb8e6', cloud: '#ffffff', fx: 0.012, fy: 0.04, octaves: 3, seed: 4, density: 1.4, cutoff: -0.45, size: 300 }
const num = (v: unknown, name: string, min: number, max: number) => {
  const n = Number(v)
  if (!Number.isFinite(n) || n < min || n > max) throw bad(`${name} must be a number from ${min} to ${max}`)
  return n
}
const hex = (v: unknown, name: string) => {
  if (typeof v !== 'string' || !/^#[0-9a-f]{6}$/i.test(v)) throw bad(`${name} is not a valid color`)
  return v.toLowerCase()
}
export function parseWallpaper(b: any) {
  return {
    base: hex(b?.base, 'background color'), cloud: hex(b?.cloud, 'cloud color'),
    fx: num(b?.fx, 'horizontal stretch', 0.001, 0.2), fy: num(b?.fy, 'vertical stretch', 0.001, 0.2),
    octaves: int(b?.octaves, 'detail', 1, 6), seed: int(b?.seed, 'seed', 0, 999),
    density: num(b?.density, 'density', 0.1, 6), cutoff: num(b?.cutoff, 'cutoff', -3, 1),
    size: int(b?.size, 'tile size', 64, 800)
  }
}
export function readWallpaper(raw: string | undefined) {
  try { return raw ? parseWallpaper(JSON.parse(raw)) : DEFAULT_WALLPAPER } catch { return DEFAULT_WALLPAPER }
}

export function parseFonts(b: any) {
  const ids = FONTS.map(f => f.id)
  /* colors are optional so fonts saved before colors existed still load */
  const col = (v: unknown, name: string, d: string) => v === undefined ? d : hex(v, name)
  return {
    display: oneOf(b?.display, ids, 'heading font'), body: oneOf(b?.body, ids, 'text font'),
    textColor: col(b?.textColor, 'text color', DEFAULT_FONTS.textColor), headColor: col(b?.headColor, 'heading color', DEFAULT_FONTS.headColor),
    deskColor: col(b?.deskColor, 'desktop label color', DEFAULT_FONTS.deskColor), brandColor: col(b?.brandColor, 'desktop title color', DEFAULT_FONTS.brandColor)
  }
}
export function readFonts(raw: string | undefined) {
  try { return raw ? parseFonts(JSON.parse(raw)) : DEFAULT_FONTS } catch { return DEFAULT_FONTS }
}
