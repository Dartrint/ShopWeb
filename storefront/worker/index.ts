import type { Category, Product } from '../shared/catalog-types.js'

type User = { id: string; name: string; email: string; role: 'shopper' | 'owner' }
type UserRow = User & { password_hash: string; password_salt: string | null }
type ProductRow = {
  id: string
  sku: string
  name_vi: string
  name_en: string
  description_vi: string
  description_en: string
  alt_vi: string
  alt_en: string
  category: string
  price: number
  stock: number
  image: string
  published: number
  featured: number
}

type ProductInput = Omit<Product, 'id' | 'sku'>
type OrderLine = { product: Product; quantity: number }
type RecordValue = Record<string, unknown>

const sessionLifetime = 30 * 24 * 60 * 60
const authWindow = 15 * 60 * 1000
const maxAuthAttempts = 12
const maxBodyBytes = 32 * 1024
const passwordProofPattern = /^[\da-f]{64}$/i
const passwordSaltPattern = /^[\da-f]{32}$/i
const allowedCategories = new Set<Category>(['strings', 'keys', 'audio', 'percussion'])

class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

function isRecord(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stringField(value: unknown, maximum: number) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maximum
    ? value.trim()
    : null
}

function jsonResponse(value: unknown, status = 200, additionalHeaders?: HeadersInit) {
  const headers = new Headers(additionalHeaders)
  headers.set('Content-Type', 'application/json; charset=utf-8')
  headers.set('Cache-Control', 'no-store')
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('X-Frame-Options', 'DENY')
  headers.set('Referrer-Policy', 'same-origin')
  return new Response(JSON.stringify(value), { status, headers })
}

function emptyResponse(status: number, additionalHeaders?: HeadersInit) {
  const headers = new Headers(additionalHeaders)
  headers.set('Cache-Control', 'no-store')
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('X-Frame-Options', 'DENY')
  headers.set('Referrer-Policy', 'same-origin')
  return new Response(null, { status, headers })
}

async function readJson(request: Request): Promise<unknown> {
  const contentLength = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(contentLength) && contentLength > maxBodyBytes) {
    throw new HttpError(413, 'Request body is too large.')
  }
  if (!request.body) throw new HttpError(400, 'Request body must be valid JSON.')

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (!value) continue
    size += value.byteLength
    if (size > maxBodyBytes) {
      await reader.cancel()
      throw new HttpError(413, 'Request body is too large.')
    }
    chunks.push(value)
  }

  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown
  } catch {
    throw new HttpError(400, 'Request body must be valid JSON.')
  }
}

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(value: string) {
  if (value.length % 2 !== 0 || !/^[\da-f]*$/i.test(value)) {
    throw new HttpError(400, 'Authentication details are invalid.')
  }
  const bytes = new Uint8Array(value.length / 2)
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16)
  }
  return bytes
}

function randomHex(byteLength: number) {
  return toHex(crypto.getRandomValues(new Uint8Array(byteLength)))
}

function constantTimeEqual(left: string, right: string) {
  let difference = left.length ^ right.length
  const length = Math.max(left.length, right.length)
  for (let index = 0; index < length; index += 1) {
    difference |= (left.charCodeAt(index) || 0) ^ (right.charCodeAt(index) || 0)
  }
  return difference === 0
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return toHex(new Uint8Array(digest))
}

async function pepperProof(proof: string, env: Env) {
  if (env.AUTH_PEPPER.length < 32) {
    throw new HttpError(503, 'Account sign-in is not configured yet.')
  }
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(env.AUTH_PEPPER),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('HMAC', key, fromHex(proof))
  return toHex(new Uint8Array(signature))
}

async function verifyOwnerPassword(candidate: string, expected: string) {
  const [candidateHash, expectedHash] = await Promise.all([sha256(candidate), sha256(expected)])
  return constantTimeEqual(candidateHash, expectedHash) && candidate.length === expected.length
}

function cookieToken(request: Request) {
  const cookie = request.headers.get('cookie') ?? ''
  for (const part of cookie.split(';')) {
    const [name, ...value] = part.trim().split('=')
    if (name === 'dartrint_session') return value.join('=')
  }
  return null
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    sku: row.sku,
    name: { vi: row.name_vi, en: row.name_en },
    description: { vi: row.description_vi, en: row.description_en },
    alt: { vi: row.alt_vi, en: row.alt_en },
    category: row.category as Category,
    price: Number(row.price),
    stock: Number(row.stock),
    image: row.image,
    published: Boolean(row.published),
    featured: Boolean(row.featured),
  }
}

function validateProduct(value: unknown): ProductInput | null {
  if (!isRecord(value) || !isRecord(value.name) || !isRecord(value.description)) return null
  const viName = stringField(value.name.vi, 120)
  const enName = stringField(value.name.en, 120)
  const viDescription = stringField(value.description.vi, 1200)
  const enDescription = stringField(value.description.en, 1200)
  const image = stringField(value.image, 500)
  const category = value.category

  if (
    !viName || !enName || !viDescription || !enDescription ||
    typeof category !== 'string' || !allowedCategories.has(category as Category) ||
    typeof value.price !== 'number' || !Number.isSafeInteger(value.price) || value.price < 0 ||
    typeof value.stock !== 'number' || !Number.isSafeInteger(value.stock) || value.stock < 0 ||
    !image || (!image.startsWith('/products/') && !/^https:\/\//i.test(image)) ||
    typeof value.published !== 'boolean'
  ) return null

  const viAlt = isRecord(value.alt) ? stringField(value.alt.vi, 250) : viName
  const enAlt = isRecord(value.alt) ? stringField(value.alt.en, 250) : enName
  return {
    name: { vi: viName, en: enName },
    description: { vi: viDescription, en: enDescription },
    alt: { vi: viAlt ?? viName, en: enAlt ?? enName },
    category: category as Category,
    price: value.price,
    stock: value.stock,
    image,
    published: value.published,
    featured: false,
  }
}

async function rateLimitAuth(request: Request, env: Env) {
  const now = Date.now()
  const ipHash = await sha256(request.headers.get('CF-Connecting-IP') ?? 'local')
  await env.DB.prepare('DELETE FROM auth_attempts WHERE reset_at <= ?').bind(now).run()
  const attempt = await env.DB.prepare(`
    INSERT INTO auth_attempts (ip_hash, count, reset_at)
    VALUES (?, 1, ?)
    ON CONFLICT(ip_hash) DO UPDATE SET
      count = CASE WHEN auth_attempts.reset_at <= ? THEN 1 ELSE auth_attempts.count + 1 END,
      reset_at = CASE WHEN auth_attempts.reset_at <= ? THEN excluded.reset_at ELSE auth_attempts.reset_at END
    RETURNING count
  `).bind(ipHash, now + authWindow, now, now).first<{ count: number }>()
  if (attempt && attempt.count > maxAuthAttempts) {
    throw new HttpError(429, 'Too many sign-in attempts. Try again in 15 minutes.')
  }
}

async function currentUser(request: Request, env: Env): Promise<User | null> {
  const token = cookieToken(request)
  if (!token) return null
  const tokenHash = await sha256(token)
  const session = await env.DB.prepare(`
    SELECT users.id, users.name, users.email, users.role
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `).bind(tokenHash, Date.now()).first<User>()
  return session
    ? { id: session.id, name: session.name, email: session.email, role: session.role === 'owner' ? 'owner' : 'shopper' }
    : null
}

async function createSession(env: Env, userId: string) {
  const randomToken = crypto.getRandomValues(new Uint8Array(32))
  const token = btoa(String.fromCharCode(...randomToken)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
  const tokenHash = await sha256(token)
  const now = Date.now()
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now),
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
      .bind(tokenHash, userId, now + sessionLifetime * 1000),
  ])
  return token
}

async function ownerResponse(request: Request, env: Env): Promise<User | Response> {
  const user = await currentUser(request, env)
  if (!user) return jsonResponse({ error: 'Sign in to continue.' }, 401)
  if (user.role !== 'owner') return jsonResponse({ error: 'Owner access is required.' }, 403)
  return user
}

async function requireSameOrigin(request: Request, url: URL) {
  const origin = request.headers.get('origin')
  if (!origin) return
  let parsedOrigin: URL
  try {
    parsedOrigin = new URL(origin)
  } catch {
    throw new HttpError(403, 'Cross-origin requests are not allowed.')
  }
  if (parsedOrigin.origin !== url.origin) {
    throw new HttpError(403, 'Cross-origin requests are not allowed.')
  }
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

async function registerShopper(request: Request, env: Env) {
  await rateLimitAuth(request, env)
  const body: unknown = await readJson(request)
  if (!isRecord(body)) throw new HttpError(400, 'Enter your name, email, and password.')
  const name = stringField(body.name, 100)
  const email = stringField(body.email, 254)?.toLowerCase()
  const salt = typeof body.salt === 'string' ? body.salt.toLowerCase() : ''
  const proof = typeof body.proof === 'string' ? body.proof.toLowerCase() : ''
  const passwordLength = body.passwordLength
  if (
    !name || !email || !isValidEmail(email) ||
    !Number.isInteger(passwordLength) || Number(passwordLength) < 12 || Number(passwordLength) > 200 ||
    !passwordSaltPattern.test(salt) || !passwordProofPattern.test(proof)
  ) {
    throw new HttpError(400, 'Use a valid email and a password between 12 and 200 characters.')
  }
  if (email === env.OWNER_EMAIL.trim().toLowerCase()) {
    throw new HttpError(409, 'An account already uses this email.')
  }

  const passwordHash = await pepperProof(proof, env)
  const id = crypto.randomUUID()
  const inserted = await env.DB.prepare(`
    INSERT INTO users (id, name, email, password_hash, password_salt, role)
    VALUES (?, ?, ?, ?, ?, 'shopper')
    ON CONFLICT(email) DO NOTHING
  `).bind(id, name, email, passwordHash, salt).run()
  if (inserted.meta.changes === 0) {
    throw new HttpError(409, 'An account already uses this email.')
  }

  const user = { id, name, email, role: 'shopper' as const }
  const token = await createSession(env, id)
  return jsonResponse({ user }, 201, {
    'Set-Cookie': `dartrint_session=${token}; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age=${sessionLifetime}`,
  })
}

async function login(request: Request, env: Env) {
  await rateLimitAuth(request, env)
  const body: unknown = await readJson(request)
  const email = isRecord(body) ? stringField(body.email, 254)?.toLowerCase() : null
  if (!email || !isValidEmail(email)) {
    throw new HttpError(401, 'Email or password is incorrect.')
  }

  let user: User | null = null
  if (email === env.OWNER_EMAIL.trim().toLowerCase()) {
    const row = await env.DB.prepare(`
      SELECT id, name, email, password_hash, password_salt, role
      FROM users WHERE email = ?
    `).bind(email).first<UserRow>()
    if (row?.password_salt && passwordSaltPattern.test(row.password_salt)) {
      const proof = isRecord(body) && typeof body.proof === 'string' ? body.proof.toLowerCase() : ''
      const passwordHash = passwordProofPattern.test(proof) ? await pepperProof(proof, env) : ''
      if (row.role !== 'owner' || !constantTimeEqual(passwordHash, row.password_hash)) {
        throw new HttpError(401, 'Email or password is incorrect.')
      }
      user = { id: row.id, name: row.name, email: row.email, role: 'owner' }
    } else {
      const password = isRecord(body) && typeof body.password === 'string' ? body.password : ''
      const ownerPassword = env.OWNER_PASSWORD
      if (!ownerPassword || ownerPassword.length < 12 || !await verifyOwnerPassword(password, ownerPassword)) {
        throw new HttpError(401, 'Email or password is incorrect.')
      }
      await env.DB.prepare(`
        INSERT INTO users (id, name, email, password_hash, password_salt, role)
        VALUES (?, ?, ?, 'owner-secret', NULL, 'owner')
        ON CONFLICT(email) DO UPDATE SET
          name = excluded.name,
          role = 'owner'
      `).bind(
        crypto.randomUUID(),
        stringField(env.OWNER_NAME, 100) ?? 'Dartrint Owner',
        email,
      ).run()
      user = await env.DB.prepare('SELECT id, name, email, role FROM users WHERE email = ?')
        .bind(email).first<User>()
    }
  } else {
    const proof = isRecord(body) && typeof body.proof === 'string' ? body.proof.toLowerCase() : ''
    const row = await env.DB.prepare(`
      SELECT id, name, email, password_hash, password_salt, role
      FROM users WHERE email = ?
    `).bind(email).first<UserRow>()
    if (!row || row.role !== 'shopper' || !row.password_salt || !passwordProofPattern.test(proof)) {
      throw new HttpError(401, 'Email or password is incorrect.')
    }
    const passwordHash = await pepperProof(proof, env)
    if (!constantTimeEqual(passwordHash, row.password_hash)) {
      throw new HttpError(401, 'Email or password is incorrect.')
    }
    user = { id: row.id, name: row.name, email: row.email, role: 'shopper' }
  }

  if (!user) throw new Error('Configured owner account could not be loaded.')
  const token = await createSession(env, user.id)
  return jsonResponse({ user }, 200, {
    'Set-Cookie': `dartrint_session=${token}; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age=${sessionLifetime}`,
  })
}

async function authChallenge(request: Request, env: Env) {
  await rateLimitAuth(request, env)
  const body: unknown = await readJson(request)
  const email = isRecord(body) ? stringField(body.email, 254)?.toLowerCase() : null
  if (!email || !isValidEmail(email)) throw new HttpError(400, 'Enter a valid email address.')

  const row = await env.DB.prepare('SELECT password_salt FROM users WHERE email = ?')
    .bind(email).first<{ password_salt: string | null }>()
  const salt = row?.password_salt && passwordSaltPattern.test(row.password_salt)
    ? row.password_salt
    : randomHex(16)
  const isOwner = email === env.OWNER_EMAIL.trim().toLowerCase()
  return jsonResponse({ salt, proofRequired: !isOwner || Boolean(row?.password_salt && passwordSaltPattern.test(row.password_salt)) })
}

async function changePassword(request: Request, env: Env) {
  await rateLimitAuth(request, env)
  const user = await currentUser(request, env)
  if (!user) throw new HttpError(401, 'Sign in to continue.')

  const body: unknown = await readJson(request)
  const newSalt = isRecord(body) && typeof body.newSalt === 'string' ? body.newSalt.toLowerCase() : ''
  const newProof = isRecord(body) && typeof body.newProof === 'string' ? body.newProof.toLowerCase() : ''
  const newPasswordLength = isRecord(body) ? body.newPasswordLength : null
  if (
    !Number.isInteger(newPasswordLength) || Number(newPasswordLength) < 12 || Number(newPasswordLength) > 200 ||
    !passwordSaltPattern.test(newSalt) || !passwordProofPattern.test(newProof)
  ) {
    throw new HttpError(400, 'Use a password between 12 and 200 characters.')
  }

  const row = await env.DB.prepare('SELECT password_hash, password_salt FROM users WHERE id = ?')
    .bind(user.id).first<{ password_hash: string; password_salt: string | null }>()
  if (!row) throw new HttpError(401, 'Sign in to continue.')

  let currentPasswordIsValid = false
  if (user.role === 'owner' && !row.password_salt) {
    const currentPassword = isRecord(body) && typeof body.currentPassword === 'string' ? body.currentPassword : ''
    const ownerPassword = env.OWNER_PASSWORD
    currentPasswordIsValid = Boolean(
      ownerPassword && ownerPassword.length >= 12 && await verifyOwnerPassword(currentPassword, ownerPassword),
    )
  } else {
    const currentProof = isRecord(body) && typeof body.currentProof === 'string' ? body.currentProof.toLowerCase() : ''
    if (row.password_salt && passwordSaltPattern.test(row.password_salt) && passwordProofPattern.test(currentProof)) {
      const currentHash = await pepperProof(currentProof, env)
      currentPasswordIsValid = constantTimeEqual(currentHash, row.password_hash)
    }
  }
  if (!currentPasswordIsValid) throw new HttpError(401, 'Current password is incorrect.')

  const token = cookieToken(request)
  if (!token) throw new HttpError(401, 'Sign in to continue.')
  const tokenHash = await sha256(token)
  const passwordHash = await pepperProof(newProof, env)
  const results = await env.DB.batch([
    env.DB.prepare('UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?')
      .bind(passwordHash, newSalt, user.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?')
      .bind(user.id, tokenHash),
  ])
  if (results[0].meta.changes !== 1) throw new Error('Password update did not update a user.')
  return emptyResponse(204)
}

async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  if (!url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 })
  await requireSameOrigin(request, url)

  if (request.method === 'GET' && url.pathname === '/api/health') {
    return jsonResponse({ status: 'ok' })
  }
  if (request.method === 'GET' && url.pathname === '/api/auth/config') {
    return jsonResponse({ mode: 'client-proof', ownerEmail: env.OWNER_EMAIL.trim().toLowerCase() })
  }
  if (request.method === 'POST' && url.pathname === '/api/auth/challenge') {
    return authChallenge(request, env)
  }
  if (request.method === 'POST' && url.pathname === '/api/auth/register') {
    return registerShopper(request, env)
  }
  if (request.method === 'POST' && url.pathname === '/api/auth/login') {
    return login(request, env)
  }
  if (request.method === 'POST' && url.pathname === '/api/auth/logout') {
    const token = cookieToken(request)
    if (token) {
      await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run()
    }
    return emptyResponse(204, {
      'Set-Cookie': 'dartrint_session=; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age=0',
    })
  }
  if (request.method === 'POST' && url.pathname === '/api/account/password') {
    return changePassword(request, env)
  }
  if (request.method === 'GET' && url.pathname === '/api/me') {
    return jsonResponse({ user: await currentUser(request, env) })
  }
  if (request.method === 'GET' && url.pathname === '/api/products') {
    const includeHidden = url.searchParams.get('all') === 'true'
    if (includeHidden) {
      const owner = await ownerResponse(request, env)
      if (owner instanceof Response) return owner
    }
    const rows = await env.DB.prepare(
      `SELECT * FROM products ${includeHidden ? '' : 'WHERE published = 1'} ORDER BY featured DESC, sku ASC`,
    ).all<ProductRow>()
    return jsonResponse((rows.results ?? []).map(mapProduct))
  }

  if (request.method === 'POST' && url.pathname === '/api/orders') {
    await rateLimitAuth(request, env)
    const body: unknown = await readJson(request)
    if (!isRecord(body)) throw new HttpError(400, 'Complete the order form and try again.')
    const name = stringField(body.name, 120)
    const email = stringField(body.email, 254)?.toLowerCase()
    const address = stringField(body.address, 500)
    const lines = body.lines
    if (
      !name || !email || !isValidEmail(email) ||
      !address || !Array.isArray(lines) || lines.length < 1 || lines.length > 30
    ) {
      throw new HttpError(400, 'Check the contact details and order items.')
    }

    const quantities = new Map<string, number>()
    for (const line of lines as unknown[]) {
      if (
        !isRecord(line) || typeof line.productId !== 'string' ||
        !Number.isInteger(line.quantity) || Number(line.quantity) < 1 || Number(line.quantity) > 20
      ) {
        throw new HttpError(400, 'One or more order quantities are invalid.')
      }
      quantities.set(line.productId, (quantities.get(line.productId) ?? 0) + Number(line.quantity))
    }

    const ids = [...quantities.keys()]
    const placeholders = ids.map(() => '?').join(', ')
    const productRows = await env.DB.prepare(
      `SELECT * FROM products WHERE published = 1 AND id IN (${placeholders})`,
    ).bind(...ids).all<ProductRow>()
    const products = new Map((productRows.results ?? []).map((row) => [row.id, mapProduct(row)]))
    let total = 0
    const orderLines: OrderLine[] = []
    for (const [productId, quantity] of quantities) {
      const product = products.get(productId)
      if (!product) {
        throw new HttpError(409, 'An item in your bag is no longer available. Refresh the catalog.')
      }
      if (quantity > product.stock) {
        throw new HttpError(409, `${product.name.vi} is no longer available in that quantity.`)
      }
      total += product.price * quantity
      if (!Number.isSafeInteger(total)) throw new HttpError(400, 'The order total is invalid.')
      orderLines.push({ product, quantity })
    }

    const orderId = crypto.randomUUID()
    const reference = `DRT-${randomHex(8).toUpperCase()}`
    await env.DB.batch([
      env.DB.prepare(`
        INSERT INTO orders (id, reference, customer_name, email, address, total, status)
        VALUES (?, ?, ?, ?, ?, ?, 'payment_setup_required')
      `).bind(orderId, reference, name, email, address, total),
      ...orderLines.map(({ product, quantity }) => env.DB.prepare(`
        INSERT INTO order_items (order_id, product_id, sku, name, unit_price, quantity, line_total)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(orderId, product.id, product.sku, product.name.vi, product.price, quantity, product.price * quantity)),
    ])

    return jsonResponse({
      reference,
      status: 'payment_setup_required',
      total,
      lines: orderLines.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name.vi,
        quantity,
        total: product.price * quantity,
      })),
    }, 201)
  }

  if (request.method === 'POST' && url.pathname === '/api/lesson-registrations') {
    await rateLimitAuth(request, env)
    const body: unknown = await readJson(request)
    const name = isRecord(body) ? stringField(body.name, 100) : null
    const email = isRecord(body) ? stringField(body.email, 254)?.toLowerCase() : null
    const course = isRecord(body) ? body.course : null
    if (!name || !email || !isValidEmail(email) || (course !== 'beginner' && course !== 'electric')) {
      throw new HttpError(400, 'Enter a name, valid email, and choose a lesson.')
    }
    const id = crypto.randomUUID()
    await env.DB.prepare(
      'INSERT INTO lesson_registrations (id, name, email, course) VALUES (?, ?, ?, ?)',
    ).bind(id, name, email, course).run()
    return jsonResponse({ id }, 201)
  }

  if (request.method === 'GET' && url.pathname === '/api/admin/orders') {
    const owner = await ownerResponse(request, env)
    if (owner instanceof Response) return owner
    const orders = await env.DB.prepare(`
      SELECT id, reference, customer_name AS customerName, email, address, total, status, created_at AS createdAt
      FROM orders ORDER BY created_at DESC LIMIT 100
    `).all()
    return jsonResponse(orders.results ?? [])
  }

  if (request.method === 'GET' && url.pathname === '/api/admin/lesson-registrations') {
    const owner = await ownerResponse(request, env)
    if (owner instanceof Response) return owner
    const registrations = await env.DB.prepare(`
      SELECT id, name, email, course, created_at AS createdAt
      FROM lesson_registrations ORDER BY created_at DESC LIMIT 100
    `).all()
    return jsonResponse(registrations.results ?? [])
  }

  if (request.method === 'POST' && url.pathname === '/api/admin/products') {
    const owner = await ownerResponse(request, env)
    if (owner instanceof Response) return owner
    const product = validateProduct(await readJson(request))
    if (!product) throw new HttpError(400, 'Product details are invalid.')

    const id = crypto.randomUUID()
    const inserted = await env.DB.prepare(`
      INSERT INTO products (
        id, sku, name_vi, name_en, description_vi, description_en, alt_vi, alt_en,
        category, price, stock, image, published, featured
      ) VALUES (
        ?, 'DRT-' || printf('%03d', (
          SELECT COALESCE(MAX(CAST(SUBSTR(sku, 5) AS INTEGER)), 0) + 1
          FROM products WHERE sku GLOB 'DRT-[0-9]*'
        )), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0
      ) RETURNING sku
    `).bind(
      id,
      product.name.vi,
      product.name.en,
      product.description.vi,
      product.description.en,
      product.alt.vi,
      product.alt.en,
      product.category,
      product.price,
      product.stock,
      product.image,
      Number(product.published),
    ).first<{ sku: string }>()
    if (!inserted) throw new Error('Product insert did not return a SKU.')
    return jsonResponse({ ...product, id, sku: inserted.sku }, 201)
  }

  const productMatch = url.pathname.match(/^\/api\/admin\/products\/([^/]+)$/)
  if (productMatch) {
    const owner = await ownerResponse(request, env)
    if (owner instanceof Response) return owner
    const id = decodeURIComponent(productMatch[1])
    if (request.method === 'PUT') {
      const product = validateProduct(await readJson(request))
      if (!product) throw new HttpError(400, 'Product details are invalid.')
      const updated = await env.DB.prepare(`
        UPDATE products SET
          name_vi = ?, name_en = ?, description_vi = ?, description_en = ?, alt_vi = ?, alt_en = ?,
          category = ?, price = ?, stock = ?, image = ?, published = ?
        WHERE id = ?
        RETURNING sku, featured
      `).bind(
        product.name.vi,
        product.name.en,
        product.description.vi,
        product.description.en,
        product.alt.vi,
        product.alt.en,
        product.category,
        product.price,
        product.stock,
        product.image,
        Number(product.published),
        id,
      ).first<{ sku: string; featured: number }>()
      if (!updated) throw new HttpError(404, 'Product not found.')
      return jsonResponse({ ...product, id, sku: updated.sku, featured: Boolean(updated.featured) })
    }
    if (request.method === 'DELETE') {
      const deleted = await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run()
      if (deleted.meta.changes === 0) throw new HttpError(404, 'Product not found.')
      return emptyResponse(204)
    }
  }

  return jsonResponse({ error: 'Not found.' }, 404)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return await handleApi(request, env)
    } catch (error) {
      if (error instanceof HttpError) return jsonResponse({ error: error.message }, error.status)
      console.error(JSON.stringify({
        event: 'api_request_failed',
        error: error instanceof Error ? error.message : 'Unexpected API failure.',
      }))
      return jsonResponse({ error: 'Something went wrong. Please try again.' }, 500)
    }
  },
} satisfies ExportedHandler<Env>
