import { T } from '~/data/messages'

export type Lang = 'pl' | 'en'

export const useLang = () => {
  const lang = useState<Lang>('lang', () => 'pl')
  const t = (k: string, v?: Record<string, string | number>) => {
    let s = T[lang.value][k] ?? T.pl[k] ?? k
    if (v) for (const x in v) s = s.replace('{' + x + '}', String(v[x]))
    return s
  }
  const money = (n: number) => n + ' PLN'
  const locale = computed(() => (lang.value === 'pl' ? 'pl-PL' : 'en-GB'))
  const setLang = (l: Lang) => {
    lang.value = l
    try { localStorage.setItem('sond-lang', l) } catch (e) {}
  }
  /* client only: restore the saved language, or guess it from the browser */
  const initLang = () => {
    let l: Lang = /^pl/i.test(navigator.language || 'pl') ? 'pl' : 'en'
    try { const s = localStorage.getItem('sond-lang'); if (s === 'pl' || s === 'en') l = s } catch (e) {}
    lang.value = l
  }
  return { lang, t, money, locale, setLang, initLang }
}
