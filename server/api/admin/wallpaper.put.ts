export default defineEventHandler(async (event) => {
  const w = parseWallpaper(await readBody(event))
  useDb().prepare('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run('wallpaper', JSON.stringify(w))
  return { ok: true }
})
