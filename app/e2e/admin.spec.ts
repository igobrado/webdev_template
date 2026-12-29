import AxeBuilder from '@axe-core/playwright'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

// redom, ne usporedno: istodobne prijave istog korisnika jedna drugoj ponište sesiju
test.describe.configure({ mode: 'default' })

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
    const updated = await request.patch(`/api/pages/${doc.id}?locale=hr`, {
      headers,
      data: { title: `${title} B`, _status: 'published' },
    })
    expect(updated.ok()).toBe(true)
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${title} B`)
  } finally {
    await request.delete(`/api/pages/${doc.id}`, { headers })
  }
})

const openAdmin = async (page: Page, role: 'ADMIN' | 'EDITOR' = 'ADMIN') => {
  await page.goto('/admin/login')
  await page.locator('#field-email').fill(process.env[`${role}_EMAIL`]!)
  await page.locator('#field-password').fill(process.env[`${role}_PASSWORD`]!)
  await page.locator('button[type=submit]').click()
  await expect(page).toHaveURL(/\/admin\/?$/)
  await expect(page.getByRole('heading', { name: 'Što želite promijeniti?' })).toBeVisible()
}

test('početna ploča vodi do svih tekstova i javlja što nedostaje', async ({ page }) => {
  await openAdmin(page)
  await expect(page.getByRole('heading', { name: 'Još treba upisati' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Upiti' }).first()).toBeVisible()
  await page.locator('.gi-card', { hasText: 'Pitanja i odgovori' }).click()
  await expect(page.getByRole('link', { name: /Pokazivanje međe/ })).toBeVisible()
})

test('urednik ne vidi upite', async ({ page }) => {
  await openAdmin(page, 'EDITOR')
  await expect(page.getByRole('link', { name: 'Upiti' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Novi upiti' })).toHaveCount(0)
})

test('skica se vidi u pregledu uživo, a na stranici tek nakon objave', async ({
  page,
  browser,
}) => {
  await openAdmin(page)
  const { doc } = await (
    await page.request.post('/api/pages?locale=hr', {
      data: { title: `Pregled ${Date.now()}`, _status: 'published' },
    })
  ).json()
  const visitor = await (await browser.newContext()).newPage()
  const draft = `Skica ${Date.now()}`
  try {
    await page.goto(`/admin/collections/pages/${doc.id}`)
    const preview = page.frameLocator('#live-preview-iframe').getByRole('heading', { level: 1 })
    await expect(preview).toHaveText(doc.title)
    await page.locator('#field-title').fill(draft)
    await expect(preview).toHaveText(draft)

    // ni adresa pregleda bez prijave ne otkriva skicu
    for (const path of [`/${doc.slug}`, `/${doc.slug}?preview=1`]) {
      await visitor.goto(path)
      await expect(visitor.getByRole('heading', { level: 1 })).toHaveText(doc.title)
    }
    await page.locator('#action-save').click()
    await expect(async () => {
      await visitor.goto(`/${doc.slug}`)
      await expect(visitor.getByRole('heading', { level: 1 })).toHaveText(draft, { timeout: 1000 })
    }).toPass()
  } finally {
    await page.request.delete(`/api/pages/${doc.id}`)
  }
})

test('javnost ne može pročitati skicu kroz API', async ({ request, playwright, baseURL }) => {
  const headers = await login(request, 'ADMIN')
  const { doc } = await (
    await request.post('/api/pages?locale=hr&draft=true', {
      headers,
      data: { title: `Tajna skica ${Date.now()}`, _status: 'draft' },
    })
  ).json()
  try {
    // novi kontekst: `request` nakon prijave šalje kolačić sesije
    const visitor = await playwright.request.newContext({ baseURL })
    const res = await visitor.get(`/api/pages/${doc.id}?draft=true`)
    expect(res.status()).toBe(404)
  } finally {
    await request.delete(`/api/pages/${doc.id}`, { headers })
  }
})

test('nova rečenica se upisuje kao rečenica, a gumb nastaje sam', async ({ page, browser }) => {
  await openAdmin(page)
  const situation = `proba ${Date.now()}`
  await page.goto('/admin/collections/services')
  const house = page.locator('.gi-question', { hasText: 'Imam kuću' })
  await house.getByRole('link', { name: 'Dodaj rečenicu' }).click()
  await expect(page.getByLabel('Što posjetitelj ima')).toHaveValue(/\d+/)
  await page.getByLabel('Veznik').selectOption(', a ')
  await page.getByLabel('U čemu je stvar').fill(situation)
  for (const name of ['title', 'explain', 'prepare', 'work', 'done']) {
    await page.locator(`#field-${name}`).fill(`Test ${name}`)
  }
  const preview = page.frameLocator('#live-preview-iframe').getByRole('heading', { level: 1 })
  await expect(preview).toHaveText(`Imam kuću, a ${situation}.`)
  const id = /services\/(\d+)/.exec(page.url())?.[1]
  try {
    await page.locator('#action-save').click()
    const visitor = await (await browser.newContext()).newPage()
    await expect(async () => {
      await visitor.goto('/')
      await visitor.getByRole('button', { name: 'Kuću' }).click()
      await visitor
        .getByRole('button', { name: `Proba ${situation.slice(6)}` })
        .click({ timeout: 1000 })
    }).toPass()
    await expect(visitor.getByRole('heading', { level: 1 })).toHaveText(
      `Imam kuću, a ${situation}.`,
    )

    // strelica mijenja redoslijed i na stranici
    await page.goto('/admin/collections/services')
    const rows = house.locator('.gi-question__row')
    await expect(rows.last()).toContainText(situation)
    await rows
      .last()
      .getByRole('button', { name: /Pomakni gore/ })
      .click()
    await expect(rows.last()).not.toContainText(situation)
    await expect(async () => {
      await visitor.goto('/')
      const items = await visitor.locator('#usluge li', { hasText: 'Imam kuću' }).allTextContents()
      expect(items.at(-1)).not.toContain(situation)
    }).toPass()
  } finally {
    await page.request.delete(`/api/services/${id}`)
  }
})

test('pregled prati polje koje se uređuje', async ({ page }) => {
  await openAdmin(page)
  const frame = page.frameLocator('#live-preview-iframe')
  const focus = async (tab: string, field: string) => {
    await page.getByRole('button', { name: tab, exact: true }).click()
    await page.locator(`#field-${field}`).focus()
  }
  await page.goto('/admin/globals/home')
  await expect(frame.getByRole('heading', { level: 1 })).toBeInViewport()

  // samo fokus, bez izmjena: sadržaj ostaje kakav je bio
  await expect(async () => {
    await focus('Upit', 'inquiry__headingBefore')
    await expect(frame.getByRole('heading', { name: 'Opišite nam što imate.' })).toBeInViewport({
      timeout: 1500,
    })
  }).toPass()
  await focus('Nešto drugo', 'other__title')
  await expect(frame.getByRole('heading', { name: /razgovor s geodetom/ })).toBeInViewport()
  await focus('Upit', 'inquiry__linkAfter')
  await expect(frame.getByRole('link', { name: 'Promijenite rečenicu' })).toBeInViewport()
  await focus('Upit', 'inquiry__successTitle')
  await expect(frame.getByText('Ovaj tekst se vidi samo u posebnoj situaciji')).toBeVisible()

  await page.goto('/admin/globals/site-settings')
  await expect(async () => {
    await page.locator('#field-phone').focus()
    await page.locator('#field-footer').focus()
    await expect(frame.locator('footer > span')).toBeInViewport({ timeout: 1500 })
  }).toPass()
})

test('tekst odgovora otvara se klikom u pregledu i s popisa', async ({ page }) => {
  await openAdmin(page)
  await page.goto('/admin/globals/home')
  const frame = page.frameLocator('#live-preview-iframe')
  const drawer = page.locator('.doc-drawer')
  await expect(async () => {
    await frame.getByText('Jedna čestica postaje dvije ili više.').click({ timeout: 1500 })
    await expect(drawer.locator('#field-explain')).toBeFocused({ timeout: 4000 })
  }).toPass()
  await expect(drawer.locator('#field-explain')).toHaveValue(/^Jedna čestica/)

  await page.goto('/admin/globals/home')
  // pregled je učitan kad reagira na izbor
  await expect(async () => {
    await frame.getByRole('button', { name: 'Zgradu' }).click()
    await expect(frame.getByRole('heading', { level: 1 })).toContainText('zgradu', { timeout: 500 })
  }).toPass()
  await page.getByRole('button', { name: 'Odgovor', exact: true }).click()
  await page.getByRole('button', { name: /Imam kuću, a nema je u katastru/ }).click()
  await expect(drawer.locator('#field-title')).toHaveValue('Elaborat za evidentiranje zgrade')
  await expect(frame.getByRole('heading', { level: 1 })).toHaveText(
    'Imam kuću, a nema je u katastru.',
  )
})

test('objavljeno iskustvo i priča pojave se na stranici, a skica ne', async ({
  page,
  browser,
  baseURL,
}) => {
  await openAdmin(page)
  const stamp = Date.now()
  const created: string[] = []
  const add = async (collection: string, data: object) => {
    const res = await page.request.post(`/api/${collection}?locale=hr`, { data })
    expect(res.ok()).toBe(true)
    created.push(`/api/${collection}/${(await res.json()).doc.id}`)
  }
  const services = await (
    await page.request.get('/api/services?locale=hr&where[title][equals]=Pokazivanje međe')
  ).json()
  const story = { problem: 'Problem', work: 'Posao', result: 'Kraj', service: services.docs[0].id }
  const quote = `Izjava ${stamp}`
  try {
    await add('testimonials', { quote, author: 'Ana', detail: 'Test', _status: 'published' })
    await add('testimonials', { quote: `Skica ${stamp}`, author: 'Ana', _status: 'draft' })
    await add('stories', { ...story, title: `Priča ${stamp}`, _status: 'published' })
    await add('stories', { ...story, title: `Skica ${stamp}`, _status: 'draft' })

    const visitor = await (await browser.newContext()).newPage()
    await visitor.goto('/')
    await expect(visitor.locator('#iskustva').getByText(quote)).toBeVisible()
    await expect(visitor.getByText(`Skica ${stamp}`)).toHaveCount(0)
    await visitor.getByRole('banner').getByRole('link', { name: 'Priče' }).click()
    await expect(visitor).toHaveURL('/price-s-terena')
    await expect(visitor.getByRole('heading', { name: `Priča ${stamp}` })).toBeVisible()
    await expect(visitor.getByText(`Skica ${stamp}`)).toHaveCount(0)
    const sitemap = await (await visitor.request.get('/sitemap.xml')).text()
    expect(sitemap).toContain(`<loc>${baseURL}/en/stories</loc>`)

    for (const path of ['/', '/price-s-terena']) {
      await visitor.setViewportSize({ width: 1280, height: 800 })
      await visitor.goto(path)
      const { violations } = await new AxeBuilder({ page: visitor }).analyze()
      expect(violations.map((v) => v.id)).toEqual([])
      await visitor.setViewportSize({ width: 320, height: 640 })
      expect(await visitor.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    }

    await visitor.getByRole('link', { name: 'English' }).click()
    await expect(visitor).toHaveURL('/en/stories')
    await visitor.goto('/price-s-terena')
    await visitor
      .getByRole('article')
      .filter({ hasText: `Priča ${stamp}` })
      .getByRole('link')
      .click()
    await expect(visitor.getByRole('heading', { level: 1 })).toHaveText(
      'Imam zemljište, a ne znam gdje mu je međa.',
    )
  } finally {
    for (const url of created) await page.request.delete(url)
  }
})
