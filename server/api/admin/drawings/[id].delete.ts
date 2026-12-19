import { unlink } from 'node:fs/promises'
import { join } from 'node:path'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const id = getRouterParam(event, 'id')!
  const row = db.prepare('SELECT file FROM drawings WHERE id = ?').get(id) as { file: string } | undefined
  if (!row) throw createError({ statusCode: 404, statusMessage: 'No such drawing' })
  db.prepare('DELETE FROM drawings WHERE id = ?').run(id)
  await unlink(join(uploadsDir(), row.file)).catch(() => {})
  return { ok: true }
})
