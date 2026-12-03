import { scryptSync, randomBytes, timingSafeEqual, createHash } from 'node:crypto'
import type { H3Event } from 'h3'
import type { DatabaseSync } from 'node:sqlite'

const COOKIE = 'sond_admin'
const SESSION_MS = 1000 * 60 * 60 * 24 * 7

export function hashPassword(pw: string): string {
  const salt = randomBytes(16).toString('hex')
  return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`
}
export function verifyPassword(pw: string, stored: string): boolean {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const a = Buffer.from(hash, 'hex'), b = scryptSync(pw, salt, 64)
  return a.length === b.length && timingSafeEqual(a, b)
}

/* the admin password comes from ADMIN_PASSWORD; change it there and restart to reset it */
export function ensureAdmin(db: DatabaseSync) {
  const pw = process.env.ADMIN_PASSWORD
  if (!pw) return
  const row = db.prepare('SELECT password_hash AS h FROM admins WHERE id = 1').get() as { h: string } | undefined
  if (row && verifyPassword(pw, row.h)) return
  db.prepare('INSERT INTO admins (id, password_hash) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET password_hash = excluded.password_hash').run(hashPassword(pw))
  db.exec('DELETE FROM sessions')
}

const sha = (s: string) => createHash('sha256').update(s).digest('hex')

export function startSession(event: H3Event) {
  const db = useDb()
  const token = randomBytes(32).toString('hex')
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now())
  db.prepare('INSERT INTO sessions (token_hash, expires_at) VALUES (?, ?)').run(sha(token), Date.now() + SESSION_MS)
  setCookie(event, COOKIE, token, {
    httpOnly: true, sameSite: 'strict', path: '/', maxAge: SESSION_MS / 1000,
    secure: !import.meta.dev && getRequestProtocol(event) === 'https'
  })
}
export function endSession(event: H3Event) {
  const token = getCookie(event, COOKIE)
  if (token) useDb().prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha(token))
  deleteCookie(event, COOKIE, { path: '/' })
}
export function isAdmin(event: H3Event): boolean {
  const token = getCookie(event, COOKIE)
  if (!token) return false
  const row = useDb().prepare('SELECT expires_at AS e FROM sessions WHERE token_hash = ?').get(sha(token)) as { e: number } | undefined
  return !!row && row.e > Date.now()
}

/* at most 5 failed logins per IP per minute */
const fails = new Map<string, number[]>()
export function loginAllowed(ip: string): boolean {
  const recent = (fails.get(ip) || []).filter(t => Date.now() - t < 60000)
  fails.set(ip, recent)
  return recent.length < 5
}
export function noteFailedLogin(ip: string) { fails.set(ip, [...(fails.get(ip) || []), Date.now()]) }
