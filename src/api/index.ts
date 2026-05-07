import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { drizzle } from 'drizzle-orm/d1';
import { eq, like, desc, or } from 'drizzle-orm';
import * as schema from './database/schema';
import { createAuth } from './auth';
import { createMiddleware } from 'hono/factory';

type Env = { Bindings: { DB: D1Database; BETTER_AUTH_SECRET: string } };
type Variables = { user: any; session: any };

const app = new Hono<Env & { Variables: Variables }>().basePath('api');

app.use(cors({ origin: '*', credentials: true }));

// ─── Auth middleware ──────────────────────────────────────────────────────────
const authMiddleware = createMiddleware<Env & { Variables: Variables }>(async (c, next) => {
  try {
    const baseURL = new URL(c.req.url);
    const auth = createAuth(`${baseURL.protocol}//${baseURL.host}`, c.env);
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    c.set('user', session?.user ?? null);
    c.set('session', session?.session ?? null);
  } catch { c.set('user', null); c.set('session', null); }
  return next();
});

const adminOnly = createMiddleware<Env & { Variables: Variables }>(async (c, next) => {
  const session = c.get('session');
  if (!session) return c.json({ error: 'Unauthorized' }, 401);
  return next();
});

// ─── Auth routes ─────────────────────────────────────────────────────────────
app.all('/auth/*', async (c) => {
  const baseURL = new URL(c.req.url);
  const auth = createAuth(`${baseURL.protocol}//${baseURL.host}`, c.env);
  return auth.handler(c.req.raw);
});

// ─── Health ───────────────────────────────────────────────────────────────────
app.get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }));

// ─── Products ────────────────────────────────────────────────────────────────
app.get('/products', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const { q, category } = c.req.query();
  let rows;
  if (q) {
    rows = await db.select().from(schema.products).where(
      or(like(schema.products.name, `%${q}%`), like(schema.products.brand, `%${q}%`), like(schema.products.barcode, `%${q}%`))
    );
  } else if (category) {
    rows = await db.select().from(schema.products).where(eq(schema.products.category, category));
  } else {
    rows = await db.select().from(schema.products);
  }
  // parse JSON fields
  const parsed = rows.map(p => ({
    ...p,
    images: JSON.parse(p.images || '[]'),
    specs: JSON.parse(p.specs || '{}'),
  }));
  return c.json(parsed);
});

app.get('/products/:id', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const [p] = await db.select().from(schema.products).where(eq(schema.products.id, c.req.param('id')));
  if (!p) return c.json({ error: 'Not found' }, 404);
  return c.json({ ...p, images: JSON.parse(p.images || '[]'), specs: JSON.parse(p.specs || '{}') });
});

app.post('/products', authMiddleware, adminOnly, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const body = await c.req.json();
  const now = new Date();
  const product = {
    ...body,
    images: JSON.stringify(body.images || [body.image]),
    specs: JSON.stringify(body.specs || {}),
    createdAt: now,
    updatedAt: now,
  };
  await db.insert(schema.products).values(product);
  return c.json({ success: true, id: body.id });
});

app.put('/products/:id', authMiddleware, adminOnly, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const body = await c.req.json();
  const update = {
    ...body,
    images: body.images ? JSON.stringify(body.images) : undefined,
    specs: body.specs ? JSON.stringify(body.specs) : undefined,
    updatedAt: new Date(),
  };
  await db.update(schema.products).set(update).where(eq(schema.products.id, c.req.param('id')));
  return c.json({ success: true });
});

app.delete('/products/:id', authMiddleware, adminOnly, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  await db.delete(schema.products).where(eq(schema.products.id, c.req.param('id')));
  return c.json({ success: true });
});

// ─── Seed products ────────────────────────────────────────────────────────────
app.post('/seed', authMiddleware, adminOnly, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const { products: prods } = await c.req.json();
  const now = new Date();
  for (const p of prods) {
    await db.insert(schema.products).values({
      ...p,
      images: JSON.stringify(p.images || [p.image]),
      specs: JSON.stringify(p.specs || {}),
      createdAt: now,
      updatedAt: now,
    }).onConflictDoNothing();
  }
  return c.json({ success: true, count: prods.length });
});

// ─── Orders ───────────────────────────────────────────────────────────────────
app.get('/orders', authMiddleware, adminOnly, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const rows = await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt));
  return c.json(rows.map(o => ({ ...o, items: JSON.parse(o.items || '[]') })));
});

app.post('/orders', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const body = await c.req.json();
  const id = `ORD-${Date.now()}`;
  await db.insert(schema.orders).values({
    ...body,
    id,
    items: JSON.stringify(body.items),
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return c.json({ success: true, id });
});

app.patch('/orders/:id/status', authMiddleware, adminOnly, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const { status } = await c.req.json();
  await db.update(schema.orders).set({ status, updatedAt: new Date() }).where(eq(schema.orders.id, c.req.param('id')));
  return c.json({ success: true });
});

// ─── POS Sales ────────────────────────────────────────────────────────────────
app.post('/pos/sales', authMiddleware, adminOnly, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const body = await c.req.json();
  const id = `POS-${Date.now()}`;
  const receiptNumber = String(Math.floor(Math.random() * 90000 + 10000));
  await db.insert(schema.posSales).values({
    ...body,
    id,
    receiptNumber,
    items: JSON.stringify(body.items),
    createdAt: new Date(),
  });
  return c.json({ success: true, id, receiptNumber });
});

app.get('/pos/sales', authMiddleware, adminOnly, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const rows = await db.select().from(schema.posSales).orderBy(desc(schema.posSales.createdAt));
  return c.json(rows.map(s => ({ ...s, items: JSON.parse(s.items || '[]') })));
});

export default app;
