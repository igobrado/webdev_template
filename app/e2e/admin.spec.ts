import { expect, test, type APIRequestContext } from '@playwright/test'

const login = async (request: APIRequestContext, role: 'ADMIN' | 'EDITOR') => {
  const res = await request.post('/api/users/login', {
    data: { email: process.env[`${role}_EMAIL`], password: process.env[`${role}_PASSWORD`] },
  })
  expect(res.ok()).toBe(true)
  return { Authorization: `JWT ${(await res.json()).token}` }
}

test('upiti i korisnici nisu dostupni javnosti ni uredniku', async ({ request }) => {
  const editor = await login(request, 'EDITOR')
  expect((await request.get('/api/inquiries', { headers: editor })).status()).toBe(403)
  const users = await (await request.get('/api/users', { headers: editor })).json()
  expect(users.docs.map((u: { email: string }) => u.email)).toEqual([process.env.EDITOR_EMAIL])
})

test('javnost ne vidi upite, korisnike ni primatelja upita', async ({ request }) => {
  expect((await request.get('/api/inquiries')).status()).toBe(403)
  expect((await request.get('/api/users')).status()).toBe(403)
  expect((await request.post('/api/pages', { data: { title: 'x' } })).status()).toBe(403)
  const settings = await (await request.get('/api/globals/site-settings')).json()
  expect(settings).not.toHaveProperty('inquiryNotifyTo')
})

test('izmjena u adminu odmah je vidljiva na stranici', async ({ page, request }) => {
  const headers = await login(request, 'ADMIN')
  const title = `Proba ${Date.now()}`
  const created = await request.post('/api/pages?locale=hr', {
    headers,
    data: { title, _status: 'published' },
  })
  const { doc } = await created.json()
  try {
    await page.goto(`/${doc.slug}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    await request.patch(`/api/pages/${doc.id}?locale=hr`, {
      headers,
      data: { title: `${title} B`, _status: 'published' },
    })
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${title} B`)
  } finally {
    await request.delete(`/api/pages/${doc.id}`, { headers })
  }
})

test('prijava u admin radi', async ({ page }) => {
  await page.goto('/admin/login')
  await page.locator('#field-email').fill(process.env.ADMIN_EMAIL!)
  await page.locator('#field-password').fill(process.env.ADMIN_PASSWORD!)
  await page.locator('button[type=submit]').click()
  await expect(page).toHaveURL(/\/admin\/?$/)
  await expect(page.getByRole('link', { name: 'Upiti' }).first()).toBeVisible()
})
