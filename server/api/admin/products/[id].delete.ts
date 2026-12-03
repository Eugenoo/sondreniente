export default defineEventHandler((event) => {
  const r = useDb().prepare('DELETE FROM products WHERE id = ?').run(getRouterParam(event, 'id')!)
  if (!r.changes) throw createError({ statusCode: 404, statusMessage: 'No such product' })
  return { ok: true }
})
