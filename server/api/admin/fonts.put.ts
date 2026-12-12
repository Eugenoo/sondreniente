export default defineEventHandler(async (event) => {
  const f = parseFonts(await readBody(event))
  useDb().prepare('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run('fonts', JSON.stringify(f))
  return { ok: true }
})
