export default defineEventHandler(async (event) => {
  const p = parseProduct(await readBody(event))
  const db = useDb()
  const base = slugify(p.name)
  let id = base, n = 2
  while (db.prepare('SELECT 1 AS x FROM products WHERE id = ?').get(id)) id = `${base}-${n++}`
  const { m } = db.prepare('SELECT COALESCE(MAX(sort), -1) AS m FROM products').get() as { m: number }
  db.prepare('INSERT INTO products (id,name,price,stock,c1,c2,pattern,c3,image,sort) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run(id, p.name, p.price, p.stock, p.c1, p.c2, p.pattern, p.c3, p.image, m + 1)
  return { id }
})
