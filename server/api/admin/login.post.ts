import { verifyPassword } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: false }) || 'unknown'
  if (!loginAllowed(ip)) throw createError({ statusCode: 429, statusMessage: 'Too many attempts, wait a minute' })
  const { password } = (await readBody(event)) || {}
  const row = useDb().prepare('SELECT password_hash AS h FROM admins WHERE id = 1').get() as { h: string } | undefined
  if (!row) throw createError({ statusCode: 503, statusMessage: 'Admin is not set up: set ADMIN_PASSWORD and restart the server' })
  if (typeof password !== 'string' || !verifyPassword(password, row.h)) {
    noteFailedLogin(ip)
    throw createError({ statusCode: 401, statusMessage: 'Wrong password' })
  }
  startSession(event)
  return { ok: true }
})
