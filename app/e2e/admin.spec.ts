import AxeBuilder from '@axe-core/playwright'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

// redom, ne usporedno: istodobne prijave istog korisnika jedna drugoj ponište sesiju; write.spec.ts zato radi kao urednik
test.describe.configure({ mode: 'default' })

const login = async (request: APIRequestContext) => {
  const res = await request.post('/api/users/login', {
    data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD },
  })
  expect(res.ok()).toBe(true)
  return { Authorization: `JWT ${(await res.json()).token}` }
}

test('javnost ne vidi upite, korisnike ni primatelja upita', async ({ request }) => {
  expect((await request.get('/api/inquiries')).status()).toBe(403)
  expect((await request.get('/api/users')).status()).toBe(403)
  expect((await request.post('/api/pages', { data: { title: 'x' } })).status()).toBe(403)
  const settings = await (await request.get('/api/globals/site-settings')).json()
  expect(settings).not.toHaveProperty('inquiryNotifyTo')
})

test('izmjena u adminu odmah je vidljiva na stranici', async ({ page, request }) => {
  const headers = await login(request)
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

const openAdmin = async (page: Page) => {
  await page.goto('/admin/login')
  await page.locator('#field-email').fill(process.env.ADMIN_EMAIL!)
  await page.locator('#field-password').fill(process.env.ADMIN_PASSWORD!)
  await page.locator('button[type=submit]').click()
  await expect(page).toHaveURL('/admin/uredi')
  await expect(page.getByRole('link', { name: 'Stranica', exact: true })).toBeVisible()
}

test('postavke imaju podatke koji se ne vide na stranici i vode do obrazaca', async ({ page }) => {
  await openAdmin(page)
  const read = async () =>
    (await (await page.request.get('/api/globals/site-settings?draft=true')).json()).phone ?? null
  const before = await read()
  const phone = `+385 91 ${String(Date.now()).slice(-7)}`
  await page.getByRole('link', { name: 'Postavke' }).click()
  try {
    await page.getByLabel('Telefon').fill(phone)
    await expect.poll(read).toBe(phone)
    const { phone: live } = await (await page.request.get('/api/globals/site-settings')).json()
    expect(live ?? null).not.toBe(phone)
    await page.getByRole('button', { name: 'Vrati', exact: true }).click()
    await expect.poll(read).toBe(before)
  } finally {
    await page.request.post('/api/globals/site-settings?draft=true', {
      data: { phone: before, _status: 'draft' },
    })
  }
  await page.getByRole('button', { name: /^Korisnici/ }).click()
  await expect(page.getByRole('link', { name: /\(vi\)/ })).toBeVisible()
  await page.getByRole('button', { name: /^Svi obrasci/ }).click()
  await page.getByRole('link', { name: /^Pitanja i odgovori/ }).click()
  await expect(page.getByRole('link', { name: /Pokazivanje međe/ })).toBeVisible()
})

test('upiti se čitaju i označavaju odgovorenima', async ({ page }) => {
  await openAdmin(page)
  const stamp = Date.now()
  const ids: number[] = []
  for (const contact of ['ana@example.com', '091 234 5678']) {
    const response = await page.request.post('/api/inquiries', {
      data: { contact, sentence: `Upit ${stamp} ${contact}`, place: 'Petrinja' },
    })
    ids.push((await response.json()).doc.id)
  }
  const status = async () =>
    (await (await page.request.get(`/api/inquiries/${ids[0]}`)).json()).status
  try {
    await page.getByRole('link', { name: /^Upiti/ }).click()
    const list = page.getByRole('navigation', { name: 'Popis upita' })
    await list.getByRole('link', { name: `Upit ${stamp} 091` }).click()
    await expect(page.getByRole('link', { name: 'Nazovi' })).toHaveAttribute('href', /^tel:/)
    const mail = list.getByRole('link', { name: `Upit ${stamp} ana` })
    await expect(mail).toContainText('Novo')
    await mail.click()
    await expect(page.getByRole('link', { name: 'Odgovori e-mailom' })).toHaveAttribute(
      'href',
      'mailto:ana@example.com',
    )
    await page.getByRole('button', { name: 'Označi odgovorenim' }).click()
    await expect(mail).not.toContainText('Novo')
    expect(await status()).toBe('answered')
    await page.getByRole('button', { name: 'Vrati među nove' }).click()
    await expect.poll(status).toBe('new')

    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: 'Obriši' }).click()
    await expect(mail).toHaveCount(0)
  } finally {
    for (const id of ids) await page.request.delete(`/api/inquiries/${id}`)
  }
})

test('stranica bez prijevoda radi i na engleskoj adresi', async ({ request }) => {
  const headers = await login(request)
  const { doc } = await (
    await request.post('/api/pages?locale=hr', {
      headers,
      data: { title: `Bez prijevoda ${Date.now()}`, _status: 'published' },
    })
  ).json()
  try {
    expect((await request.get(`/en/${doc.slug}`)).status()).toBe(200)
  } finally {
    await request.delete(`/api/pages/${doc.id}`, { headers })
  }
})

test('ekrani admina su pristupačni i stanu na mobitel', async ({ page }) => {
  await openAdmin(page)
  const ready = page.frameLocator('iframe').locator('[contenteditable]').first()
  for (const path of ['uredi?dio=postavke', 'collections/inquiries', 'uredi']) {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(`/admin/${path}`)
    if (path === 'uredi') await expect(ready).toBeVisible()
    await expect(page.locator('.cms-app, .cms-inbox')).toBeVisible()
    // okvir je sama stranica i ima svoj test
    const { violations } = await new AxeBuilder({ page })
      .include('.cms-bar')
      .include('.cms-app, .cms-inbox')
      .exclude('iframe')
      .analyze()
    expect(violations.map(({ id, nodes }) => [id, nodes[0].html])).toEqual([])
    await page.setViewportSize({ width: 360, height: 700 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  }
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
  const headers = await login(request)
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
  const house = page.locator('.cms-group', { hasText: 'Imam kuću' })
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
    const rows = house.locator('.cms-group__row')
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
    await expect(frame.getByRole('heading', { name: 'Opišite nam što imate' })).toBeInViewport({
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
