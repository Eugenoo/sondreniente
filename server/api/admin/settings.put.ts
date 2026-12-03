export default defineEventHandler(async (event) => {
  const s = parseSettings(await readBody(event))
  const db = useDb()
  const up = db.prepare('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
  for (const [k, v] of Object.entries(s)) up.run(k, v)
  return { ok: true }
})
