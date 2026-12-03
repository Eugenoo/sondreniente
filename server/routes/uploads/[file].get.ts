import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const TYPES: Record<string, string> = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' }

export default defineEventHandler(async (event) => {
  const file = getRouterParam(event, 'file') || ''
  if (!/^[a-f0-9]{16}\.(webp|png|jpg)$/.test(file)) throw createError({ statusCode: 404 })
  try {
    const data = await readFile(join(uploadsDir(), file))
    setHeader(event, 'content-type', TYPES[file.split('.')[1]])
    setHeader(event, 'x-content-type-options', 'nosniff')
    setHeader(event, 'cache-control', 'public, max-age=31536000, immutable') // every upload gets a new random name
    return data
  } catch (e) {
    throw createError({ statusCode: 404 })
  }
})
