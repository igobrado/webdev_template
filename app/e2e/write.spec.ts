import { expect, test, type Page } from '@playwright/test'

test.describe.configure({ mode: 'default' })
// zapelo pisanje javi se prije isteka testa, pa se privremeni sadržaj stigne obrisati
test.use({ actionTimeout: 10_000 })

const openAdmin = async (page: Page) => {
  await page.goto('/admin/login')
  await page.locator('#field-email').fill(process.env.EDITOR_EMAIL!)
  await page.locator('#field-password').fill(process.env.EDITOR_PASSWORD!)
  await page.locator('button[type=submit]').click()
  await expect(page.getByRole('heading', { name: 'Što želite promijeniti?' })).toBeVisible()
}

/** Vlastiti početak i usluga, da test ne dira stvarne tekstove. */
const addService = async (page: Page) => {
  const stamp = String(Date.now())
  const post = async (path: string, data: object) => {
    const response = await page.request.post(`/api/${path}?locale=hr`, { data })
    expect(response.ok()).toBe(true)
    return (await response.json()).doc.id as number
  }
  const subject = await post('subjects', { label: `Gumb ${stamp}`, word: `riječ ${stamp}` })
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

/** Obriše i upiše tekst kao korisnik, tipkovnicom. */
const write = async (page: Page, text: ReturnType<Page['locator']>, value: string) => {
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

test('tekst se piše izravno na stranici, a javan je tek nakon objave', async ({
  page,
  browser,
}) => {
  await openAdmin(page)
  const { stamp, service, subject, remove } = await addService(page)
  const visitor = await (await browser.newContext()).newPage()
  const address = `/usluge/usluga-${stamp}`
  try {
    await page.locator('.gi-dash').getByRole('link', { name: 'Piši po stranici' }).click()
    await expect(page).toHaveURL('/admin/uredi')
    const site = page.frameLocator('iframe[title="Stranica za pisanje"]')
    const status = page.locator('.gi-write__status')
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
    await expect(status).toHaveText('Spremljeno kao skica')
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
    await expect(status).toHaveText('Čeka objavu')

    const saved = await page.request.get(`/api/services/${service}?draft=true&locale=hr&depth=0`)
    expect(await saved.json()).toMatchObject({
      title: 'Novi naziv',
      explain: 'Prvi red.\nDrugi red.',
      ending: `, a proba ${stamp}`,
      prepare: 'Priprema',
      subject,
    })
    await visitor.goto(address)
    await expect(visitor.getByText('Staro objašnjenje.')).toBeVisible()
    expect((await (await visitor.request.get(`/api/subjects/${subject}`)).json()).word).toBe(
      `riječ ${stamp}`,
    )

    await page.getByRole('button', { name: 'Objavi', exact: true }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('checkbox', { name: 'Odgovor: Novi naziv' })).toBeChecked()
    await expect(dialog.getByRole('checkbox', { name: /Što posjetitelj ima/ })).toBeChecked()
    for (const old of await dialog.getByRole('checkbox', { name: /Ranija skica/ }).all())
      await expect(old).not.toBeChecked()
    await dialog.getByRole('button', { name: 'Objavi odabrano' }).click()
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
    await page.goto(`/admin/uredi?stranica=services-${service}`)
    const site = page.frameLocator('iframe[title="Stranica za pisanje"]')
    await expect(site.locator('html')).toHaveAttribute('lang', 'hr')
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(site.locator('html')).toHaveAttribute('lang', 'en')
    const explain = site.locator(`[data-edit="services/${service}:explain"]`)
    await expect(explain).toHaveAttribute('contenteditable')
    await write(page, explain, 'New explanation.')
    await expect(page.locator('.gi-write__status')).toHaveText('Spremljeno kao skica')
    const { explain: saved, work } = await (
      await page.request.get(`/api/services/${service}?draft=true&locale=all&depth=0`)
    ).json()
    expect(saved).toEqual({ hr: 'Staro objašnjenje.', en: 'New explanation.' })
    // neprevedeno polje ne smije dobiti hrvatski tekst kao prijevod
    expect(work.en ?? null).toBeNull()
  } finally {
    await remove()
  }
})
