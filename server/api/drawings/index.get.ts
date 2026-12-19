/* approved drawings for everyone, plus the status of the visitor's own (?mine=id,id) */
export default defineEventHandler((event) => {
  const db = useDb()
  const url = (f: string) => `/uploads/${f}`
  const approved = (db.prepare("SELECT id, file FROM drawings WHERE status = 'approved' ORDER BY created_at DESC LIMIT 200").all() as any[])
    .map(r => ({ id: r.id, url: url(r.file) }))
  const ids = String(getQuery(event).mine || '').split(',').filter(i => /^[a-f0-9]{16}$/.test(i)).slice(0, 50)
  const get = db.prepare('SELECT id, file, status FROM drawings WHERE id = ?')
  const mine = ids.map(i => get.get(i) as any).filter(Boolean).map(r => ({ id: r.id, url: url(r.file), status: r.status }))
  return { approved, mine }
})
