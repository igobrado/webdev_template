import { expect, test, type Page } from '@playwright/test'

test.describe.configure({ mode: 'default' })
// zapelo pisanje javi se prije isteka testa, pa se privremeni sadržaj stigne obrisati
test.use({ actionTimeout: 10_000 })

const openAdmin = async (page: Page) => {
  await page.goto('/admin/login')
  await page.locator('#field-email').fill(process.env.EDITOR_EMAIL!)
  await page.locator('#field-password').fill(process.env.EDITOR_PASSWORD!)
  await page.locator('button[type=submit]').click()
  await expect(page).toHaveURL('/admin/uredi')
}

const siteOf = (page: Page) => page.frameLocator('iframe[title="Stranica za uređivanje"]')

const draftOf = async (page: Page, path: string) =>
  (await page.request.get(`/api/${path}?draft=true&locale=all&depth=0`)).json()

/** Objavi samo ono što je test promijenio. */
const publish = async (page: Page) => {
  await page.getByRole('button', { name: /^Objavi \d/ }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: /^Objavi \d/ }).click()
  await expect(dialog).toHaveCount(0)
}

/** Vlastiti početak i usluga, da test ne dira stvarne tekstove. */
const addService = async (page: Page) => {
  const stamp = String(Date.now())
  const post = async (path: string, data: object) => {
    const response = await page.request.post(`/api/${path}?locale=hr`, { data })
    expect(response.ok()).toBe(true)
    return (await response.json()).doc.id as number
  }
  const subject = await post('subjects', {
    label: `Gumb ${stamp}`,
    word: `riječ ${stamp}`,
    _status: 'published',
  })
  const service = await post('services', {
    subject,
    ending: `, a proba ${stamp}`,
    title: `Usluga ${stamp}`,
    explain: 'Staro objašnjenje.',
    prepare: 'Priprema',
    work: 'Posao',
    done: 'Kraj',
    _status: 'published',
  })
  const remove = async () => {
    await page.request.delete(`/api/services/${service}`)
    await page.request.delete(`/api/subjects/${subject}`)
  }
  return { stamp, subject, service, remove }
}

/** Najmanja ispravna slika. */
const pixel = (stamp: string | number) => ({
  name: `proba-${stamp}.png`,
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64',
  ),
})

/** Obriše i upiše tekst kao korisnik, tipkovnicom. */
const write = async (page: Page, text: ReturnType<Page['locator']>, value: string) => {
  // prije hidracije klik još ne otvara pisanje
  await expect(text).toHaveAttribute('contenteditable')
  await text.click()
  await expect(text).toBeFocused()
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.type(value)
}

test('ekran za pisanje i oznake rade samo uz prijavu', async ({ page }) => {
  await page.goto('/admin/uredi')
  await expect(page).toHaveURL(/\/admin\/login/)
  await page.goto('/?preview=1&uredi=1')
  await expect(page.locator('#vrh')).toBeVisible()
  await expect(page.locator('[contenteditable]')).toHaveCount(0)
})

test('urednik ne vidi upite ni druge korisnike', async ({ page }) => {
  await openAdmin(page)
  await expect(page.getByRole('link', { name: /^Upiti/ })).toHaveCount(0)
  expect((await page.request.get('/api/inquiries')).status()).toBe(403)
  const users = await (await page.request.get('/api/users')).json()
  expect(users.docs.map((u: { email: string }) => u.email)).toEqual([process.env.EDITOR_EMAIL])
  await page.goto('/admin/collections/inquiries')
  await expect(page.getByRole('navigation', { name: 'Popis upita' })).toHaveCount(0)
})

test('tekst se piše izravno na stranici, a javan je tek nakon objave', async ({
  page,
  browser,
}) => {
  await openAdmin(page)
  const { stamp, service, subject, remove } = await addService(page)
  const visitor = await (await browser.newContext()).newPage()
  const address = `/usluge/usluga-${stamp}`
  try {
    // dokumenti su dodani mimo ekrana, pa ga treba učitati ponovno
    await page.reload()
    const site = siteOf(page)
    const field = (path: string) => site.locator(`[data-edit="services/${service}:${path}"]`)
    const choice = site.getByRole('button', { name: `Gumb ${stamp}` })
    await expect(async () => {
      await choice.click()
      await expect(site.getByRole('heading', { level: 1 })).toContainText(stamp, { timeout: 500 })
    }).toPass()

    // više redaka, a isti se naziv mijenja i u popisu usluga
    await write(page, field('explain'), 'Prvi red.')
    await page.keyboard.press('Enter')
    await page.keyboard.type('Drugi red.')
    await write(page, field('title').first(), 'novi naziv')
    await expect(site.locator('#usluge').getByText('Novi naziv', { exact: true })).toBeVisible()
    await write(page, field('ending'), `a nova proba ${stamp}.`)
    await page.keyboard.press('Enter')
    await expect(site.getByRole('heading', { level: 1 })).toHaveText(
      `Imam riječ ${stamp} a nova proba ${stamp}.`,
    )
    // gumb nastaje iz rečenice
    await expect(site.getByRole('button', { name: `Nova proba ${stamp}` })).toBeVisible()

    // razmaknica u gumbu piše, a ne pritišće ga
    await write(page, choice.locator('span'), `Dva ${stamp}`)
    await expect(site.locator(`[data-edit="subjects/${subject}:label"]`)).toHaveText(`Dva ${stamp}`)
    await page.keyboard.press('Enter')

    // Vrati: najprije gumb, pa nastavak rečenice
    await page.getByRole('button', { name: 'Vrati' }).click()
    await expect(site.locator(`[data-edit="subjects/${subject}:label"]`)).toHaveText(
      `Gumb ${stamp}`,
    )
    await page.getByRole('button', { name: 'Vrati' }).click()
    await expect(site.getByRole('heading', { level: 1 })).toHaveText(
      `Imam riječ ${stamp}, a proba ${stamp}.`,
    )
    await write(page, site.locator(`h1 [data-edit="subjects/${subject}:word"]`), `stvar ${stamp}`)
    await page.keyboard.press('Enter')
    await expect
      .poll(async () => (await draftOf(page, `subjects/${subject}`)).word.hr)
      .toBe(`stvar ${stamp}`)
    expect(await draftOf(page, `services/${service}`)).toMatchObject({
      title: { hr: 'Novi naziv' },
      explain: { hr: 'Prvi red.\nDrugi red.' },
      ending: { hr: `, a proba ${stamp}` },
      prepare: { hr: 'Priprema' },
      subject,
    })
    await visitor.goto(address)
    await expect(visitor.getByText('Staro objašnjenje.')).toBeVisible()
    expect((await (await visitor.request.get(`/api/subjects/${subject}`)).json()).word).toBe(
      `riječ ${stamp}`,
    )

    await page.getByRole('button', { name: /^Objavi \d/ }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('checkbox', { name: /^Objavi: Novi naziv/ })).toBeChecked()
    await expect(dialog.getByRole('checkbox', { name: /^Objavi: Izbor: Gumb/ })).toBeChecked()
    // što nije mijenjano ovdje, samo od sebe se ne objavljuje
    for (const old of await dialog.locator('li:has(small)').getByRole('checkbox').all())
      await expect(old).not.toBeChecked()
    await dialog.getByRole('button', { name: /^Objavi \d/ }).click()
    await expect(dialog).toHaveCount(0)

    await expect(async () => {
      await visitor.goto(address)
      await expect(visitor.getByText('Drugi red.')).toBeVisible({ timeout: 1000 })
    }).toPass()
    await expect(visitor.getByText(`Imam stvar ${stamp}, a proba ${stamp}.`)).toBeVisible()
  } finally {
    await remove()
  }
})

test('engleski se piše zasebno i ne dira hrvatski', async ({ page }) => {
  await openAdmin(page)
  const { service, remove } = await addService(page)
  try {
    await page.goto(`/admin/uredi?stranica=services/${service}`)
    const site = siteOf(page)
    await expect(site.locator('html')).toHaveAttribute('lang', 'hr')
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(site.locator('html')).toHaveAttribute('lang', 'en')
    const explain = site.locator(`[data-edit="services/${service}:explain"]`)
    await expect(explain).toHaveAttribute('contenteditable')
    await write(page, explain, 'New explanation.')
    await expect
      .poll(async () => (await draftOf(page, `services/${service}`)).explain)
      .toEqual({ hr: 'Staro objašnjenje.', en: 'New explanation.' })
    const { work } = await draftOf(page, `services/${service}`)
    // neprevedeno polje ne smije dobiti hrvatski tekst kao prijevod
    expect(work.en ?? null).toBeNull()
  } finally {
    await remove()
  }
})

test('rečenica se dodaje, premješta i briše na stranici, a posjetitelj to vidi tek nakon objave', async ({
  page,
}) => {
  await openAdmin(page)
  const { stamp, service, subject, remove } = await addService(page)
  const own = async (query = '') =>
    (
      await (
        await page.request.get(
          `/api/services?depth=0&limit=0&sort=_order&where[subject][equals]=${subject}${query}`,
        )
      ).json()
    ).docs as { id: number; drawing: string; removed?: boolean }[]
  try {
    await page.reload()
    const site = siteOf(page)
    const group = site.locator('#usluge').locator('li, section, div', { hasText: `riječ ${stamp}` })
    const add = group.getByRole('button', { name: '+ Dodaj rečenicu' }).last()
    // prije hidracije gumb se vidi, ali još ne radi
    await expect(site.locator('[contenteditable]').first()).toBeVisible()
    await add.click()
    await expect.poll(async () => (await own('&draft=true')).length).toBe(2)
    const added = (await own('&draft=true')).find(({ id }) => id !== service)!.id
    expect(await own('&where[_status][equals]=published')).toHaveLength(1)

    // prazno mjesto je već označeno, pa se samo piše
    const title = site.getByRole('heading', { level: 1 })
    await expect(title).toContainText('[ŠTO TREBA RIJEŠITI]')
    await expect(title.locator(`[data-edit="services/${added}:ending"]`)).toBeFocused()
    await page.keyboard.type(`trebam nešto ${stamp}`)
    await page.keyboard.press('Enter')
    await expect
      .poll(async () => (await draftOf(page, `services/${added}`)).ending.hr)
      .toBe(` i trebam nešto ${stamp}`)

    await site.getByRole('button', { name: 'Promijeni skicu' }).focus()
    await page.keyboard.press('Enter')
    await page.getByRole('dialog').getByRole('button', { name: 'Zgrada s izmjerama' }).click()
    await expect
      .poll(async () => (await draftOf(page, `services/${added}`)).drawing)
      .not.toBe((await draftOf(page, `services/${service}`)).drawing)

    const order = async () => (await own('&draft=true')).map(({ id }) => id)
    expect(await order()).toEqual([service, added])
    const tool = (name: RegExp) => site.locator('#usluge').getByRole('button', { name })
    await tool(new RegExp(`^Pomakni dolje: Usluga ${stamp}`, 'i')).click({ force: true })
    await expect.poll(order).toEqual([added, service])

    // brisanje čeka objavu i može se vratiti
    const erase = tool(new RegExp(`^Obriši: Usluga ${stamp}`, 'i'))
    await erase.click({ force: true })
    await expect(erase).toHaveCount(0)
    await page.getByRole('button', { name: 'Vrati', exact: true }).click()
    await erase.click({ force: true })
    await expect(erase).toHaveCount(0)
    expect((await page.request.get(`/api/services/${service}`)).ok()).toBe(true)

    await page.getByRole('button', { name: /^Objavi \d/ }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByText('Obrisano', { exact: true })).toBeVisible()
    // nedovršena rečenica se još ne objavljuje
    await dialog.getByRole('checkbox', { name: 'Objavi: Rečenica bez naziva' }).first().uncheck()
    await dialog.getByRole('button', { name: /^Objavi \d/ }).click()
    await expect(dialog).toHaveCount(0)
    expect((await page.request.get(`/api/services/${service}`)).status()).toBe(404)
  } finally {
    for (const { id } of await own('&draft=true')) await page.request.delete(`/api/services/${id}`)
    await remove()
  }
})

test('priča i fotografija dodaju se na stranici, a promjena se može poništiti', async ({
  page,
}) => {
  await openAdmin(page)
  const stamp = Date.now()
  const { doc } = await (
    await page.request.post('/api/stories?locale=hr', {
      data: {
        title: `Priča ${stamp}`,
        problem: 'Problem',
        work: 'Posao',
        result: 'Kraj',
        _status: 'published',
      },
    })
  ).json()
  const key = `stories/${doc.id}`
  let photo: number | undefined
  try {
    await page.goto('/admin/uredi?stranica=stories')
    const site = siteOf(page)
    await expect(site.locator('[contenteditable]').first()).toBeVisible()
    await site.locator(`[data-photo="${key}:photo"]`).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Što je na slici?').fill(`Slika ${stamp}`)
    await dialog.locator('input[type=file]').setInputFiles(pixel(stamp))
    await expect(dialog).toHaveCount(0)
    await expect.poll(async () => (await draftOf(page, key)).photo ?? null).not.toBeNull()
    photo = (await draftOf(page, key)).photo
    await expect(site.getByAltText(`Slika ${stamp}`)).toBeVisible()
    expect((await (await page.request.get(`/api/${key}?depth=0`)).json()).photo ?? null).toBeNull()

    await write(page, site.locator(`[data-edit="${key}:result"]`), 'Drugi kraj')
    await expect.poll(async () => (await draftOf(page, key)).result.hr).toBe('Drugi kraj')
    await page.getByRole('button', { name: /^Objavi 2/ }).click()
    await dialog.getByRole('button', { name: `Poništi: Priča: Priča ${stamp}, završetak` }).click()
    await expect.poll(async () => (await draftOf(page, key)).result.hr).toBe('Kraj')
    await dialog.getByRole('button', { name: 'Još ne' }).click()
    await expect(site.locator(`[data-edit="${key}:result"]`)).toHaveText('Kraj')
    await publish(page)
    expect((await (await page.request.get(`/api/${key}?depth=0`)).json()).photo).toBe(photo)
  } finally {
    await page.request.delete(`/api/${key}`)
    if (photo) await page.request.delete(`/api/media/${photo}`)
  }
})

test('odlomci tekstualne stranice pišu se na stranici, svaki jezik zasebno', async ({ page }) => {
  await openAdmin(page)
  const paragraph = (text: string) => ({
    type: 'paragraph',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [{ type: 'text', text, mode: 'normal', style: '', detail: 0, format: 0, version: 1 }],
  })
  const { docs } = await (
    await page.request.get('/api/pages?depth=0&where[slug][equals]=impressum')
  ).json()
  const { blockType } = docs[0].layout.find((block: { content?: unknown }) => block.content)
  const root = { type: 'root', version: 1, direction: 'ltr', format: '', indent: 0 }
  const created = await page.request.post('/api/pages?locale=hr', {
    data: {
      title: `Tekst ${Date.now()}`,
      _status: 'published',
      layout: [
        {
          blockType,
          content: { root: { ...root, children: [paragraph('Prvi'), paragraph('Drugi')] } },
        },
      ],
    },
  })
  expect(created.ok()).toBe(true)
  const key = `pages/${(await created.json()).doc.id}`
  const textOf = async (locale: string) => {
    const { layout } = await (
      await page.request.get(`/api/${key}?draft=true&depth=0&locale=${locale}&fallback-locale=none`)
    ).json()
    return layout[0].content?.root.children.map((p: { children: { text: string }[] }) =>
      p.children.map(({ text }) => text).join(''),
    )
  }
  try {
    await page.goto(`/admin/uredi?stranica=${key}`)
    const second = siteOf(page).locator(`[data-edit="${key}:layout.0.content.1"]`)
    await write(page, second, 'Novi drugi')
    await page.keyboard.press('Enter')
    await expect.poll(() => textOf('hr')).toEqual(['Prvi', 'Novi drugi'])
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(siteOf(page).locator('html')).toHaveAttribute('lang', 'en')
    await expect(second).toHaveAttribute('contenteditable')
    await write(page, second, 'New second')
    await expect.poll(() => textOf('en')).toEqual(['Prvi', 'New second'])
    expect(await textOf('hr')).toEqual(['Prvi', 'Novi drugi'])
  } finally {
    await page.request.delete(`/api/${key}`)
  }
})

test('vodič vodi od praznog mjesta do sljedećeg', async ({ page }) => {
  await openAdmin(page)
  const guide = page.getByRole('complementary', { name: 'Prazna mjesta' })
  const next = guide.getByRole('button', { name: 'Sljedeće' })
  await next.click()
  await expect(guide).toContainText(/Upišite: .+1 od \d+ praznih mjesta/)
  const selected = () =>
    siteOf(page)
      .locator('html')
      .evaluate(() => String(getSelection()))
  await expect.poll(selected).toMatch(/^\[.+\]$/)
  const first = await selected()
  await next.click()
  await expect(guide).toContainText('2 od')
  await expect.poll(selected).not.toBe(first)
})

test('starija verzija vraća se iz povijesti kao skica', async ({ page }) => {
  await openAdmin(page)
  const { service, remove } = await addService(page)
  const key = `services/${service}`
  const version = await draftOf(page, key)
  // izmišljena povijest samo ove usluge, da vraćanje ne dira stvarne tekstove; vrijeme je u budućnosti jer se stavke
  // dodane nakon vraćene verzije uklanjaju
  const at = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString()
  await page.route(/\/api\/.+\/versions\?/, (route) =>
    route.fulfill({
      json: {
        docs: route.request().url().includes('/services/versions')
          ? [
              { parent: service, createdAt: at(60), version },
              {
                parent: service,
                createdAt: at(30),
                version: { ...version, explain: { hr: 'Još starije.' } },
              },
            ]
          : [],
      },
    }),
  )
  try {
    await page.goto('/admin/uredi?dio=postavke')
    await page.getByRole('button', { name: /^Povijest/ }).click()
    await expect(page.getByText('Sada na stranici')).toBeVisible()
    await page.getByRole('button', { name: /^Vrati verziju/ }).click()
    await expect.poll(async () => (await draftOf(page, key)).explain.hr).toBe('Još starije.')
    expect((await (await page.request.get(`/api/${key}?locale=hr`)).json()).explain).toBe(
      'Staro objašnjenje.',
    )
    await expect(page.getByRole('button', { name: 'Objavi 1 promjenu' })).toBeVisible()
  } finally {
    await remove()
  }
})

test('izbornik gore otvara svaku stranicu, i nakon promjene jezika', async ({ page }) => {
  await openAdmin(page)
  const site = siteOf(page)
  const select = page.getByLabel('Stranica koju uređujete')
  const title = site.getByRole('heading', { level: 1 })
  await expect(site.locator('[contenteditable]').first()).toBeVisible()
  for (const [name, heading] of [
    ['Priče s terena', 'Priče s terena'],
    ['Impressum', 'Impressum'],
    ['Usluga: Parcelacijski elaborat', 'Parcelacija zemljišta'],
  ]) {
    await select.selectOption({ label: name })
    await expect(select.locator('option:checked')).toHaveText(name)
    await expect(title).toHaveText(heading)
  }
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await expect(site.locator('html')).toHaveAttribute('lang', 'en')
  await select.selectOption({ label: 'Impressum' })
  await expect(title).toHaveText('Imprint')
  await select.selectOption({ label: 'Početna' })
  await expect(site.locator('#usluge')).toBeVisible()
})

test('usluga dobiva fotografiju, a može se i ukloniti', async ({ page, browser }) => {
  await openAdmin(page)
  const { stamp, service, remove } = await addService(page)
  const key = `services/${service}`
  const visitor = await (await browser.newContext()).newPage()
  const picture = visitor.getByAltText(`Slika ${stamp}`)
  let photo: number | undefined
  const visit = () => visitor.goto(`/usluge/usluga-${stamp}`)
  try {
    await page.goto(`/admin/uredi?stranica=${key}`)
    const site = siteOf(page)
    await expect(site.locator('[contenteditable]').first()).toBeVisible()
    await site.locator(`[data-photo="${key}:photo"]`).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Što je na slici?').fill(`Slika ${stamp}`)
    await dialog.locator('input[type=file]').setInputFiles(pixel(stamp))
    await expect(site.getByAltText(`Slika ${stamp}`)).toBeVisible()
    await expect.poll(async () => (await draftOf(page, key)).photo ?? null).not.toBeNull()
    photo = (await draftOf(page, key)).photo
    await visit()
    await expect(picture).toHaveCount(0)
    await publish(page)
    await expect(async () => {
      await visit()
      await expect(picture).toBeVisible({ timeout: 1000 })
    }).toPass()

    await site.getByRole('button', { name: 'Zamijeni ili ukloni' }).focus()
    await page.keyboard.press('Enter')
    await dialog.getByRole('button', { name: 'Ukloni sa stranice' }).click()
    await expect(site.getByRole('button', { name: /Dodaj fotografiju/ })).toBeVisible()
    await publish(page)
    await expect(async () => {
      await visit()
      await expect(picture).toHaveCount(0, { timeout: 1000 })
    }).toPass()
    await expect(visitor.getByRole('heading', { level: 1 })).toBeVisible()
  } finally {
    await remove()
    if (photo) await page.request.delete(`/api/media/${photo}`)
  }
})
