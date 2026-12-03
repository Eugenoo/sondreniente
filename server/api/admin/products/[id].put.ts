export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const p = parseProduct(await readBody(event))
  const r = useDb().prepare('UPDATE products SET name=?, price=?, stock=?, c1=?, c2=?, pattern=?, c3=?, image=? WHERE id=?')
    .run(p.name, p.price, p.stock, p.c1, p.c2, p.pattern, p.c3, p.image, id)
  if (!r.changes) throw createError({ statusCode: 404, statusMessage: 'No such product' })
  return { ok: true }
})
