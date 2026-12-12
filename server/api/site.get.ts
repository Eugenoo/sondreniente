export default defineEventHandler(() => {
  const db = useDb()
  const s = Object.fromEntries((db.prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[]).map(r => [r.key, r.value]))
  const products = (db.prepare('SELECT id,name,price,stock,c1,c2,pattern,c3,image FROM products ORDER BY sort, id').all() as any[]).map(p => ({ ...p }))
  return {
    config: {
      email: s.email, instagram: s.instagram, phone: s.phone, spotify: s.spotify,
      circumference: Number(s.circumference), lookbookYears: JSON.parse(s.lookbookYears) as number[],
      wallpaper: readWallpaper(s.wallpaper),
      fonts: readFonts(s.fonts)
    },
    products
  }
})
