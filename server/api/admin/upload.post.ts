import { randomBytes } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const MAX = 3 * 1024 * 1024

/* sniff the real file type from its first bytes, never trust the filename */
function sniff(b: Buffer): 'webp' | 'png' | 'jpg' | null {
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  if (b.length > 8 && b.readUInt32BE(0) === 0x89504e47) return 'png'
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  return null
}

export default defineEventHandler(async (event) => {
  const parts = await readMultipartFormData(event)
  const file = parts?.find(p => p.name === 'file')
  if (!file?.data?.length) throw createError({ statusCode: 400, statusMessage: 'No file sent' })
  if (file.data.length > MAX) throw createError({ statusCode: 413, statusMessage: 'Photo is too big (max 3 MB)' })
  const ext = sniff(file.data)
  if (!ext) throw createError({ statusCode: 400, statusMessage: 'Photo must be a WebP, PNG or JPEG image' })
  const name = `${randomBytes(8).toString('hex')}.${ext}`
  useDb()
  await writeFile(join(uploadsDir(), name), file.data)
  return { url: `/uploads/${name}` }
})
