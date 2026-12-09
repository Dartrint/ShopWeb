import { createHash, randomBytes, randomUUID, scrypt, scryptSync, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import express, { type NextFunction, type Request, type Response } from 'express'
import helmet from 'helmet'
import type { DatabaseSync } from 'node:sqlite'
import { mapProduct, type Category, type Product } from './db.js'

const scryptAsync = promisify(scrypt)
const sessionLifetime = 30 * 24 * 60 * 60
const authAttempts = new Map<string, { count: number; resetAt: number }>()

type User = { id: string; name: string; email: string; role: 'shopper' | 'owner' }
type RequestWithUser = Request & { user?: User }

const allowedCategories = new Set<Category>(['strings', 'keys', 'audio', 'percussion'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stringField(value: unknown, maximum: number) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maximum
    ? value.trim()
    : null
}

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function parseCookies(header: string | undefined) {
  return Object.fromEntries((header ?? '').split(';').flatMap((part) => {
    const separator = part.indexOf('=')
    if (separator < 0) return []
    return [[part.slice(0, separator).trim(), decodeURIComponent(part.slice(separator + 1).trim())]]
  }))
}

function setSessionCookie(response: Response, token: string, production: boolean) {
  const secure = production ? '; Secure' : ''
  response.setHeader(
    'Set-Cookie',
    `dartrint_session=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${sessionLifetime}${secure}`,
  )
}

function clearSessionCookie(response: Response, production: boolean) {
  const secure = production ? '; Secure' : ''
  response.setHeader('Set-Cookie', `dartrint_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`)
}

function createPasswordHash(password: string) {
  const salt = randomBytes(16)
  const hash = scryptSync(password, salt, 64)
  return `${salt.toString('hex')}:${hash.toString('hex')}`
}

async function verifyPassword(password: string, stored: string) {
  const [saltHex, hashHex] = stored.split(':')
  if (!saltHex || !hashHex) return false
  const expected = Buffer.from(hashHex, 'hex')
  const actual = (await scryptAsync(password, Buffer.from(saltHex, 'hex'), expected.length)) as Buffer
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

function safeUser(row: Record<string, unknown>): User {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    role: row.role === 'owner' ? 'owner' : 'shopper',
  }
}

function rateLimitAuth(request: Request, response: Response, next: NextFunction) {
  const now = Date.now()
  const key = request.ip ?? 'unknown'
  const current = authAttempts.get(key)
  if (authAttempts.size > 512) {
    for (const [address, attempt] of authAttempts) {
      if (attempt.resetAt <= now) authAttempts.delete(address)
    }
  }
  if (!current || current.resetAt <= now) {
    authAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 })
    next()
    return
  }
  if (current.count >= 12) {
    response.status(429).json({ error: 'Too many sign-in attempts. Try again in 15 minutes.' })
    return
  }
  current.count += 1
  next()
}

function validateProduct(value: unknown): Omit<Product, 'id' | 'sku'> | null {
  if (!isRecord(value) || !isRecord(value.name) || !isRecord(value.description)) return null
  const viName = stringField(value.name.vi, 120)
  const enName = stringField(value.name.en, 120)
  const viDescription = stringField(value.description.vi, 1200)
  const enDescription = stringField(value.description.en, 1200)
  const category = value.category
  const price = value.price
  const stock = value.stock
  const image = stringField(value.image, 500)
  const published = value.published

  if (
    !viName || !enName || !viDescription || !enDescription ||
    typeof category !== 'string' || !allowedCategories.has(category as Category) ||
    typeof price !== 'number' || !Number.isSafeInteger(price) || price < 0 ||
    typeof stock !== 'number' || !Number.isSafeInteger(stock) || stock < 0 ||
    !image || (!image.startsWith('/products/') && !/^https:\/\//i.test(image)) ||
    typeof published !== 'boolean'
  ) return null

  const viAlt = isRecord(value.alt) ? stringField(value.alt.vi, 250) : viName
  const enAlt = isRecord(value.alt) ? stringField(value.alt.en, 250) : enName
  return {
    name: { vi: viName, en: enName },
    description: { vi: viDescription, en: enDescription },
    alt: { vi: viAlt ?? viName, en: enAlt ?? enName },
    category: category as Category,
    price,
    stock,
    image,
    published,
    featured: false,
  }
}

export function createApp(db: DatabaseSync, options: { production?: boolean; staticDirectory?: string } = {}) {
  const app = express()
  const production = options.production ?? false

  app.disable('x-powered-by')
  app.use(helmet({ contentSecurityPolicy: false }))
  app.use(express.json({ limit: '32kb' }))

  app.use((request, response, next) => {
    const origin = request.get('origin')
    if (origin) {
      try {
        const parsedOrigin = new URL(origin)
        const sameHost = parsedOrigin.host === request.get('host')
        const localDevelopmentOrigin = !production && (
          parsedOrigin.origin === 'http://localhost:5173' ||
          parsedOrigin.origin === 'http://127.0.0.1:5173'
        )
        if (!sameHost && !localDevelopmentOrigin) {
          response.status(403).json({ error: 'Cross-origin requests are not allowed.' })
          return
        }
      } catch {
        response.status(403).json({ error: 'Cross-origin requests are not allowed.' })
        return
      }
    }
    next()
  })

  const requireUser = (request: RequestWithUser, response: Response, next: NextFunction) => {
    const token = parseCookies(request.get('cookie')).dartrint_session
    if (!token) {
      response.status(401).json({ error: 'Sign in to continue.' })
      return
    }
    const session = db.prepare(`
      SELECT users.id, users.name, users.email, users.role
      FROM sessions JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `).get(hashToken(token), Date.now()) as Record<string, unknown> | undefined
    if (!session) {
      response.status(401).json({ error: 'Your session has expired. Sign in again.' })
      return
    }
    request.user = safeUser(session)
    next()
  }

  const requireOwner = (request: RequestWithUser, response: Response, next: NextFunction) => {
    requireUser(request, response, () => {
      if (request.user?.role !== 'owner') {
        response.status(403).json({ error: 'Owner access is required.' })
        return
      }
      next()
    })
  }

  app.get('/api/auth/config', (_request, response) => response.json({ mode: 'node' }))

  app.get('/api/health', (_request, response) => response.json({ status: 'ok' }))

  app.get('/api/products', (request: RequestWithUser, response, next) => {
    const includeHidden = request.query.all === 'true'
    if (!includeHidden) {
      const rows = db.prepare('SELECT * FROM products WHERE published = 1 ORDER BY featured DESC, sku ASC').all() as Record<string, unknown>[]
      response.json(rows.map(mapProduct))
      return
    }
    requireOwner(request, response, next)
  }, (_request, response) => {
    const rows = db.prepare('SELECT * FROM products ORDER BY featured DESC, sku ASC').all() as Record<string, unknown>[]
    response.json(rows.map(mapProduct))
  })

  app.get('/api/me', (request: RequestWithUser, response) => {
    const token = parseCookies(request.get('cookie')).dartrint_session
    if (!token) {
      response.json({ user: null })
      return
    }
    const session = db.prepare(`
      SELECT users.id, users.name, users.email, users.role
      FROM sessions JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `).get(hashToken(token), Date.now()) as Record<string, unknown> | undefined
    response.json({ user: session ? safeUser(session) : null })
  })

  app.post('/api/auth/register', rateLimitAuth, async (request, response, next) => {
    try {
      const body: unknown = request.body
      if (!isRecord(body)) {
        response.status(400).json({ error: 'Enter your name, email, and password.' })
        return
      }
      const name = stringField(body.name, 100)
      const email = stringField(body.email, 254)?.toLowerCase()
      const password = typeof body.password === 'string' ? body.password : ''
      if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 200) {
        response.status(400).json({ error: 'Use a valid email and a password between 12 and 200 characters.' })
        return
      }
      const id = randomUUID()
      try {
        db.prepare('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)')
          .run(id, name, email, createPasswordHash(password), 'shopper')
      } catch (error) {
        if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
          response.status(409).json({ error: 'An account already uses this email.' })
          return
        }
        throw error
      }
      const user = { id, name, email, role: 'shopper' as const }
      const token = createSession(db, id)
      setSessionCookie(response, token, production)
      response.status(201).json({ user })
    } catch (error) {
      next(error)
    }
  })

  app.post('/api/auth/login', rateLimitAuth, async (request, response, next) => {
    try {
      const body: unknown = request.body
      const email = isRecord(body) ? stringField(body.email, 254)?.toLowerCase() : null
      const password = isRecord(body) && typeof body.password === 'string' ? body.password : ''
      const row = email
        ? db.prepare('SELECT id, name, email, password_hash, role FROM users WHERE email = ?').get(email) as Record<string, unknown> | undefined
        : undefined
      if (!row || !(await verifyPassword(password, String(row.password_hash)))) {
        response.status(401).json({ error: 'Email or password is incorrect.' })
        return
      }
      const user = safeUser(row)
      const token = createSession(db, user.id)
      setSessionCookie(response, token, production)
      response.json({ user })
    } catch (error) {
      next(error)
    }
  })

  app.post('/api/auth/logout', (request, response) => {
    const token = parseCookies(request.get('cookie')).dartrint_session
    if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
    clearSessionCookie(response, production)
    response.status(204).end()
  })

  app.post('/api/account/password', rateLimitAuth, requireUser, async (request: RequestWithUser, response, next) => {
    try {
      const user = request.user
      const token = parseCookies(request.get('cookie')).dartrint_session
      if (!user || !token) {
        response.status(401).json({ error: 'Sign in to continue.' })
        return
      }

      const body: unknown = request.body
      const currentPassword = isRecord(body) && typeof body.currentPassword === 'string' ? body.currentPassword : ''
      const newPassword = isRecord(body) && typeof body.newPassword === 'string' ? body.newPassword : ''
      if (newPassword.length < 12 || newPassword.length > 200) {
        response.status(400).json({ error: 'Use a password between 12 and 200 characters.' })
        return
      }

      const row = db.prepare('SELECT password_hash FROM users WHERE id = ?')
        .get(user.id) as { password_hash: string } | undefined
      if (!row || !(await verifyPassword(currentPassword, row.password_hash))) {
        response.status(401).json({ error: 'Current password is incorrect.' })
        return
      }

      const tokenHash = hashToken(token)
      db.exec('BEGIN IMMEDIATE')
      try {
        db.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
          .run(createPasswordHash(newPassword), user.id)
        db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?')
          .run(user.id, tokenHash)
        db.exec('COMMIT')
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
      response.status(204).end()
    } catch (error) {
      next(error)
    }
  })

  app.post('/api/orders', rateLimitAuth, (request, response, next) => {
    try {
      const body: unknown = request.body
      if (!isRecord(body)) {
        response.status(400).json({ error: 'Complete the order form and try again.' })
        return
      }
      const name = stringField(body.name, 120)
      const email = stringField(body.email, 254)?.toLowerCase()
      const address = stringField(body.address, 500)
      const lines = body.lines
      if (
        !name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !address || !Array.isArray(lines) || lines.length < 1 || lines.length > 30
      ) {
        response.status(400).json({ error: 'Check the contact details and order items.' })
        return
      }
      const quantities = new Map<string, number>()
      for (const line of lines as unknown[]) {
        if (!isRecord(line) || typeof line.productId !== 'string' || !Number.isInteger(line.quantity) || Number(line.quantity) < 1 || Number(line.quantity) > 20) {
          response.status(400).json({ error: 'One or more order quantities are invalid.' })
          return
        }
        quantities.set(line.productId, (quantities.get(line.productId) ?? 0) + Number(line.quantity))
      }

      const orderId = randomUUID()
      const reference = `DRT-${randomBytes(8).toString('hex').toUpperCase()}`
      const getProduct = db.prepare('SELECT * FROM products WHERE id = ? AND published = 1')
      const insertOrder = db.prepare(`
        INSERT INTO orders (id, reference, customer_name, email, address, total, status)
        VALUES (?, ?, ?, ?, ?, ?, 'payment_setup_required')
      `)
      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, sku, name, unit_price, quantity, line_total)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      let total = 0
      const orderLines: Array<{ product: Product; quantity: number }> = []
      for (const [productId, quantity] of quantities) {
        const row = getProduct.get(productId) as Record<string, unknown> | undefined
        if (!row) {
          response.status(409).json({ error: 'An item in your bag is no longer available. Refresh the catalog.' })
          return
        }
        const product = mapProduct(row)
        if (quantity > product.stock) {
          response.status(409).json({ error: `${product.name.vi} is no longer available in that quantity.` })
          return
        }
        total += product.price * quantity
        orderLines.push({ product, quantity })
      }

      db.exec('BEGIN IMMEDIATE')
      try {
        insertOrder.run(orderId, reference, name, email, address, total)
        for (const { product, quantity } of orderLines) {
          insertItem.run(orderId, product.id, product.sku, product.name.vi, product.price, quantity, product.price * quantity)
        }
        db.exec('COMMIT')
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }

      response.status(201).json({
        reference,
        status: 'payment_setup_required',
        total,
        lines: orderLines.map(({ product, quantity }) => ({
          productId: product.id,
          name: product.name.vi,
          quantity,
          total: product.price * quantity,
        })),
      })
    } catch (error) {
      next(error)
    }
  })

  app.post('/api/lesson-registrations', rateLimitAuth, (request, response) => {
    const body: unknown = request.body
    const name = isRecord(body) ? stringField(body.name, 100) : null
    const email = isRecord(body) ? stringField(body.email, 254)?.toLowerCase() : null
    const course = isRecord(body) ? body.course : null
    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || (course !== 'beginner' && course !== 'electric')) {
      response.status(400).json({ error: 'Enter a name, valid email, and choose a lesson.' })
      return
    }
    const id = randomUUID()
    db.prepare('INSERT INTO lesson_registrations (id, name, email, course) VALUES (?, ?, ?, ?)')
      .run(id, name, email, course)
    response.status(201).json({ id })
  })

  app.get('/api/admin/orders', requireOwner, (_request, response) => {
    const orders = db.prepare(`
      SELECT id, reference, customer_name AS customerName, email, address, total, status, created_at AS createdAt
      FROM orders ORDER BY created_at DESC LIMIT 100
    `).all()
    response.json(orders)
  })

  app.get('/api/admin/lesson-registrations', requireOwner, (_request, response) => {
    const registrations = db.prepare(`
      SELECT id, name, email, course, created_at AS createdAt
      FROM lesson_registrations ORDER BY created_at DESC LIMIT 100
    `).all()
    response.json(registrations)
  })

  app.post('/api/admin/products', requireOwner, (request, response) => {
    const product = validateProduct(request.body)
    if (!product) {
      response.status(400).json({ error: 'Product details are invalid.' })
      return
    }
    const id = randomUUID()
    db.exec('BEGIN IMMEDIATE')
    let sku: string
    try {
      const highestSku = db.prepare(`
        SELECT MAX(CAST(SUBSTR(sku, 5) AS INTEGER)) AS highest
        FROM products WHERE sku GLOB 'DRT-[0-9]*'
      `).get() as { highest: number | null }
      sku = `DRT-${String((highestSku.highest ?? 0) + 1).padStart(3, '0')}`
      db.prepare(`
        INSERT INTO products (
          id, sku, name_vi, name_en, description_vi, description_en, alt_vi, alt_en,
          category, price, stock, image, published, featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
      `).run(id, sku, product.name.vi, product.name.en, product.description.vi, product.description.en, product.alt.vi, product.alt.en, product.category, product.price, product.stock, product.image, Number(product.published))
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
    response.status(201).json({ ...product, id, sku })
  })

  app.put('/api/admin/products/:id', requireOwner, (request, response) => {
    const id = Array.isArray(request.params.id) ? request.params.id[0] : request.params.id
    if (!id) {
      response.status(404).json({ error: 'Product not found.' })
      return
    }
    const product = validateProduct(request.body)
    if (!product) {
      response.status(400).json({ error: 'Product details are invalid.' })
      return
    }
    const existing = db.prepare('SELECT sku, featured FROM products WHERE id = ?').get(id) as { sku: string; featured: number } | undefined
    if (!existing) {
      response.status(404).json({ error: 'Product not found.' })
      return
    }
    db.prepare(`
      UPDATE products SET
        name_vi = ?, name_en = ?, description_vi = ?, description_en = ?, alt_vi = ?, alt_en = ?,
        category = ?, price = ?, stock = ?, image = ?, published = ?
      WHERE id = ?
    `).run(product.name.vi, product.name.en, product.description.vi, product.description.en, product.alt.vi, product.alt.en, product.category, product.price, product.stock, product.image, Number(product.published), id)
    response.json({ ...product, id, sku: existing.sku, featured: Boolean(existing.featured) })
  })

  app.delete('/api/admin/products/:id', requireOwner, (request, response) => {
    const id = Array.isArray(request.params.id) ? request.params.id[0] : request.params.id
    if (!id) {
      response.status(404).json({ error: 'Product not found.' })
      return
    }
    const result = db.prepare('DELETE FROM products WHERE id = ?').run(id)
    if (result.changes === 0) {
      response.status(404).json({ error: 'Product not found.' })
      return
    }
    response.status(204).end()
  })

  if (options.staticDirectory) {
    app.use(express.static(options.staticDirectory))
    app.get('/{*path}', (_request, response) => response.sendFile('index.html', { root: options.staticDirectory }))
  }

  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    console.error('Request failed', error)
    if (isRecord(error) && error.type === 'entity.parse.failed') {
      response.status(400).json({ error: 'Request body must be valid JSON.' })
      return
    }
    response.status(500).json({ error: 'Something went wrong. Please try again.' })
  })

  return app
}

function createSession(db: DatabaseSync, userId: string) {
  const token = randomBytes(32).toString('base64url')
  const now = Date.now()
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now)
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .run(hashToken(token), userId, now + sessionLifetime * 1000)
  return token
}

export function createOwner(db: DatabaseSync, name: string, email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || password.length < 12) {
    throw new Error('OWNER_EMAIL must be valid and OWNER_PASSWORD must be at least 12 characters.')
  }
  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role)
    VALUES (?, ?, ?, ?, 'owner')
    ON CONFLICT(email) DO UPDATE SET role = 'owner'
  `).run(randomUUID(), name.trim() || 'Dartrint Owner', normalizedEmail, createPasswordHash(password))
}
