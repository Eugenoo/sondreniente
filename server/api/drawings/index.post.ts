import { randomBytes } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const MAX_BYTES = 800 * 1024
const MAX_PENDING = 300
const PER_HOUR = 10
const hits = new Map<string, number[]>()

/* a visitor's drawing: a 600x360 PNG from the paint room, held back until the admin approves it */
export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter(t => now - t < 3600_000)
  if (recent.length >= PER_HOUR) throw createError({ statusCode: 429, statusMessage: 'Too many drawings, try again later' })

  const body = await readBody(event)
  const m = typeof body?.image === 'string' ? /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(body.image) : null
  if (!m) throw createError({ statusCode: 400, statusMessage: 'Drawing must be a PNG' })
  const buf = Buffer.from(m[1], 'base64')
  if (buf.length > MAX_BYTES) throw createError({ statusCode: 413, statusMessage: 'Drawing is too big' })
  if (buf.length < 33 || buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(16) !== 600 || buf.readUInt32BE(20) !== 360)
    throw createError({ statusCode: 400, statusMessage: 'Drawing is not valid' })

  const db = useDb()
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM drawings WHERE status = 'pending'").get() as { n: number }
  if (n >= MAX_PENDING) throw createError({ statusCode: 503, statusMessage: 'The gallery is full for now' })

  const id = randomBytes(8).toString('hex')
  const file = `${randomBytes(8).toString('hex')}.png`
  await writeFile(join(uploadsDir(), file), buf)
  db.prepare('INSERT INTO drawings (id, file, status, created_at) VALUES (?,?,?,?)').run(id, file, 'pending', now)
  hits.set(ip, [...recent, now])
  return { id, url: `/uploads/${file}`, status: 'pending' }
})
