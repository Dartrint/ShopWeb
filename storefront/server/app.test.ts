import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import type { AddressInfo } from 'node:net'
import { createApp, createOwner } from './app.js'
import { openDatabase } from './db.js'

describe('shop API', () => {
  const db = openDatabase(':memory:')
  const app = createApp(db)
  let server: ReturnType<typeof app.listen>
  let baseUrl: string
  let ownerCookie = ''

  before(async () => {
    createOwner(db, 'Shop owner', 'owner@example.test', 'correct horse battery staple')
    server = app.listen(0)
    await new Promise<void>((resolve) => server.once('listening', resolve))
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })

  after(async () => {
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
    db.close()
  })

  it('serves published sample instruments without exposing owner data', async () => {
    const response = await fetch(`${baseUrl}/api/products`)
    const products = await response.json() as Array<{ category: string; published: boolean }>
    assert.equal(response.status, 200)
    assert.ok(products.length >= 5)
    assert.ok(products.every((product) => product.published))
    assert.ok(products.some((product) => product.category === 'strings'))
  })

  it('accepts the local Vite origin and rejects unrelated browser origins', async () => {
    const development = await fetch(`${baseUrl}/api/products`, {
      headers: { origin: 'http://127.0.0.1:5173' },
    })
    const unrelated = await fetch(`${baseUrl}/api/products`, {
      headers: { origin: 'https://unrelated.example' },
    })
    assert.equal(development.status, 200)
    assert.equal(unrelated.status, 403)
  })

  it('does not trust local development origins in production', async () => {
    const productionServer = createApp(db, { production: true }).listen(0)
    await new Promise<void>((resolve) => productionServer.once('listening', resolve))
    try {
      const address = productionServer.address() as AddressInfo
      const response = await fetch(`http://127.0.0.1:${address.port}/api/products`, {
        headers: { origin: 'http://127.0.0.1:5173' },
      })
      assert.equal(response.status, 403)
    } finally {
      await new Promise<void>((resolve) => productionServer.close(() => resolve()))
    }
  })

  it('requires an owner session to read unpublished inventory', async () => {
    const denied = await fetch(`${baseUrl}/api/products?all=true`)
    assert.equal(denied.status, 401)

    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'owner@example.test', password: 'correct horse battery staple' }),
    })
    assert.equal(login.status, 200)
    ownerCookie = login.headers.get('set-cookie')?.split(';')[0] ?? ''
    assert.ok(ownerCookie.startsWith('dartrint_session='))

    const allowed = await fetch(`${baseUrl}/api/products?all=true`, { headers: { cookie: ownerCookie } })
    assert.equal(allowed.status, 200)
  })

  it('creates shopper accounts without granting owner access', async () => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'New shopper',
        email: 'shopper@example.test',
        password: 'a secure sample password',
      }),
    })
    const result = await response.json() as { user: { role: string } }
    const cookie = response.headers.get('set-cookie')?.split(';')[0] ?? ''
    assert.equal(response.status, 201)
    assert.equal(result.user.role, 'shopper')
    assert.notEqual(
      (db.prepare('SELECT password_hash FROM users WHERE email = ?').get('shopper@example.test') as { password_hash: string }).password_hash,
      'a secure sample password',
    )

    const denied = await fetch(`${baseUrl}/api/admin/orders`, { headers: { cookie } })
    assert.equal(denied.status, 403)
  })

  it('changes an authenticated shopper password and invalidates other sessions', async () => {
    const registration = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Password change',
        email: 'password-change@example.test',
        password: 'a secure original password',
      }),
    })
    const currentCookie = registration.headers.get('set-cookie')?.split(';')[0] ?? ''
    assert.equal(registration.status, 201)

    const secondLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'password-change@example.test', password: 'a secure original password' }),
    })
    const otherCookie = secondLogin.headers.get('set-cookie')?.split(';')[0] ?? ''
    assert.equal(secondLogin.status, 200)

    const incorrectPassword = await fetch(`${baseUrl}/api/account/password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: currentCookie },
      body: JSON.stringify({ currentPassword: 'incorrect password', newPassword: 'a secure replacement password' }),
    })
    assert.equal(incorrectPassword.status, 401)

    const shortPassword = await fetch(`${baseUrl}/api/account/password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: currentCookie },
      body: JSON.stringify({ currentPassword: 'a secure original password', newPassword: 'too short' }),
    })
    assert.equal(shortPassword.status, 400)

    const changed = await fetch(`${baseUrl}/api/account/password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: currentCookie },
      body: JSON.stringify({ currentPassword: 'a secure original password', newPassword: 'a secure replacement password' }),
    })
    assert.equal(changed.status, 204)

    const currentSession = await fetch(`${baseUrl}/api/me`, { headers: { cookie: currentCookie } })
    const invalidatedSession = await fetch(`${baseUrl}/api/me`, { headers: { cookie: otherCookie } })
    assert.equal((await currentSession.json() as { user: { email: string } | null }).user?.email, 'password-change@example.test')
    assert.equal((await invalidatedSession.json() as { user: null }).user, null)

    const oldPasswordLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'password-change@example.test', password: 'a secure original password' }),
    })
    const newPasswordLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'password-change@example.test', password: 'a secure replacement password' }),
    })
    assert.equal(oldPasswordLogin.status, 401)
    assert.equal(newPasswordLogin.status, 200)
  })

  it('creates an order requiring payment setup and ignores client-supplied prices', async () => {
    const productsResponse = await fetch(`${baseUrl}/api/products`)
    const products = await productsResponse.json() as Array<{ id: string; price: number }>
    const product = products[0]
    const response = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Sample buyer',
        email: 'buyer@example.test',
        address: 'Sample address',
        lines: [{ productId: product.id, quantity: 1, price: 1 }],
      }),
    })
    const order = await response.json() as { status: string; total: number }
    assert.equal(response.status, 201)
    assert.equal(order.status, 'payment_setup_required')
    assert.equal(order.total, product.price)
  })

  it('persists lesson interest and allows the owner to review it', async () => {
    const submitted = await fetch(`${baseUrl}/api/lesson-registrations`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Sample learner', email: 'learner@example.test', course: 'beginner' }),
    })
    assert.equal(submitted.status, 201)

    const review = await fetch(`${baseUrl}/api/admin/lesson-registrations`, { headers: { cookie: ownerCookie } })
    const registrations = await review.json() as Array<{ email: string; course: string }>
    assert.equal(review.status, 200)
    assert.equal(registrations[0].email, 'learner@example.test')
    assert.equal(registrations[0].course, 'beginner')
  })

  it('creates, publishes, and removes products through the owner API', async () => {
    const draft = {
      name: { vi: 'Bàn trộn thử nghiệm', en: 'Sample audio mixer' },
      description: { vi: 'Thiết bị minh họa cho danh mục âm thanh.', en: 'Illustrative item for the audio category.' },
      category: 'audio',
      price: 2500000,
      stock: 2,
      image: '/products/microphone.jpg',
      published: false,
    }
    const createdResponse = await fetch(`${baseUrl}/api/admin/products`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: ownerCookie },
      body: JSON.stringify(draft),
    })
    const created = await createdResponse.json() as { id: string; sku: string }
    assert.equal(createdResponse.status, 201)
    assert.ok(created.sku.startsWith('DRT-'))

    const publicCatalog = await fetch(`${baseUrl}/api/products`).then((response) => response.json()) as Array<{ id: string }>
    assert.ok(!publicCatalog.some((product) => product.id === created.id))

    const publishedResponse = await fetch(`${baseUrl}/api/admin/products/${created.id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', cookie: ownerCookie },
      body: JSON.stringify({ ...draft, price: 2700000, published: true }),
    })
    assert.equal(publishedResponse.status, 200)
    const publishedCatalog = await fetch(`${baseUrl}/api/products`).then((response) => response.json()) as Array<{ id: string; price: number }>
    assert.equal(publishedCatalog.find((product) => product.id === created.id)?.price, 2700000)

    const deleted = await fetch(`${baseUrl}/api/admin/products/${created.id}`, {
      method: 'DELETE',
      headers: { cookie: ownerCookie },
    })
    assert.equal(deleted.status, 204)
  })

  it('does not accept an invalid category or negative product price', async () => {
    const response = await fetch(`${baseUrl}/api/admin/products`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: ownerCookie },
      body: JSON.stringify({
        name: { vi: 'Mẫu', en: 'Sample' },
        description: { vi: 'Mô tả', en: 'Description' },
        category: 'not-an-instrument',
        price: -1,
        stock: 1,
        image: '/products/sample.jpg',
        published: true,
      }),
    })
    assert.equal(response.status, 400)
  })
})
