import { expect, test } from '@playwright/test'

test('gumbi slažu rečenicu, a odgovor i obrazac je prate', async ({ page }) => {
  await page.goto('/')
  const heading = page.getByRole('heading', { level: 1 })
  await expect(heading).toHaveText('Imam zemljište i želim ga podijeliti.')
  await expect(page.getByRole('heading', { name: 'Opišite nam što imate' })).toBeVisible()

  await page.getByRole('button', { name: 'Kuću' }).click()
  await page.getByRole('button', { name: 'Kupac traži uredne papire' }).click()
  await expect(heading).toHaveText('Imam kuću, a kupac traži uredne papire.')
  await expect(
    page.getByRole('heading', { name: 'Treba vam provjera prije prodaje' }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 2, name: 'Imam kuću, a kupac traži uredne papire.' }),
  ).toBeVisible()
})

test('odabrani gumbi i skica prate rečenicu od prvog prikaza', async ({ page }) => {
  await page.goto('/')
  const drawing = page.locator('[data-drawing]')
  const pressed = page.getByRole('button', { pressed: true })
  await expect(pressed).toHaveText(['Zemljište', 'Želim ga podijeliti'])
  await expect(drawing).toHaveAttribute('data-drawing', 'subdivision')

  await page.getByRole('button', { name: 'Zgradu' }).click()
  await expect(pressed).toHaveText(['Zgradu', 'Stanovi nisu razdvojeni'])
  await expect(drawing).toHaveAttribute('data-drawing', 'flats')
  await page.getByRole('button', { name: 'Nešto drugo' }).click()
  await expect(drawing).toHaveAttribute('data-drawing', 'parcel')
})

test('gumbi ostaju na mjestu kad se rečenica promijeni', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const choices = page.getByRole('group', { name: 'Što imate?' })
  await page.evaluate(() => document.fonts.ready)
  const before = await choices.boundingBox()
  await page.getByRole('button', { name: 'Ne znam gdje mu je međa' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('međa')
  expect((await choices.boundingBox())?.y).toBe(before?.y)
})

test('„Nešto drugo” postoji kod svakog izbora', async ({ page }) => {
  await page.goto('/')
  for (const [button, word] of [
    ['Zemljište', 'zemljište'],
    ['Kuću', 'kuću'],
    ['Zgradu', 'zgradu'],
    ['Projekt za gradnju', 'projekt'],
  ]) {
    await page.getByRole('button', { name: button }).click()
    await page.getByRole('button', { name: 'Nešto drugo' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      `Imam ${word} i trebam savjet.`,
    )
  }
})

test('popis usluga vraća na vrh sa složenom rečenicom', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Imam zgradu, a nacrta više nema/ }).click()
  const heading = page.getByRole('heading', { level: 1 })
  await expect(heading).toHaveText('Imam zgradu, a nacrta više nema.')
  await expect(heading).toBeInViewport()
  await expect(heading).toBeFocused()
})

test('bez JavaScripta poveznica iz popisa otvara odabranu rečenicu', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
  await page.goto('/')
  await page.getByRole('link', { name: /Imam zgradu, a nacrta više nema/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Imam zgradu, a nacrta više nema.',
  )
})

test('stranice nemaju grešaka u konzoli', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  page.on('pageerror', (error) => errors.push(error.message))
  for (const path of ['/', '/?usluga=2', '/en', '/privatnost']) {
    await page.goto(path, { waitUntil: 'networkidle' })
  }
  expect(errors).toEqual([])
})
