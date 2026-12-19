export default defineEventHandler(async (event) => {
  const status = (await readBody(event))?.status
  if (status !== 'approved' && status !== 'pending') throw createError({ statusCode: 400, statusMessage: 'status is not valid' })
  const r = useDb().prepare('UPDATE drawings SET status = ? WHERE id = ?').run(status, getRouterParam(event, 'id')!)
  if (!r.changes) throw createError({ statusCode: 404, statusMessage: 'No such drawing' })
  return { ok: true }
})
