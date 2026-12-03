import { COL, TINTS, DEFAULT_WALLPAPER } from '~/data/site'
import type { Config, SiteData } from '~/data/site'

export interface Product {
  id: string; name: string; price: number; stock?: number
  c: [string, string, string, string]; bg: string; image?: string
}

const EMPTY: Config = { email: '', instagram: '', phone: '', spotify: '', circumference: 57, lookbookYears: [], wallpaper: DEFAULT_WALLPAPER }

/* the shop content from the database; loaded once on the server by loadSite() */
export const useSite = () => {
  const raw = useState<SiteData | null>('site', () => null)
  const config = computed(() => raw.value?.config ?? EMPTY)
  const products = computed<Product[]>(() =>
    (raw.value?.products ?? []).map((p, i) => ({
      id: p.id, name: p.name, price: p.price, stock: p.stock ?? undefined, image: p.image ?? undefined,
      c: [COL[p.c1], COL[p.c2], p.pattern, COL[p.c3]], bg: TINTS[i % 4]
    })))
  const igURL = computed(() => 'https://instagram.com/' + config.value.instagram)
  const loadSite = async () => { raw.value = await $fetch<SiteData>('/api/site') }
  return { config, products, igURL, loadSite }
}
