import { expect, test, type Page } from '@playwright/test'

// svaki test ima vlastitu "IP adresu" da ograničenje broja upita ne blokira ponovljena pokretanja
test.use({
  extraHTTPHeaders: {
    'x-forwarded-for': `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 254) + 1).join('.')}`,
  },
})

const submit = (page: Page) => page.getByRole('button', { name: 'Pošalji upit' }).click()

test('upit s rečenicom se sprema i vlasnik dobije e-mail', async ({ page, request }) => {
  const place = `Testno mjesto ${Date.now()}`
  await page.goto('/')
  await page.getByRole('button', { name: 'Ne znam gdje mu je međa' }).click()
  await page.getByLabel('Telefon ili e-mail').fill('ana@example.com')
  await page.getByLabel('Mjesto, a broj čestice ako ga znate').fill(place)
  await page.waitForTimeout(2100) // kraće od 2 s forma smatra botom
  await submit(page)
  await expect(page.getByRole('status')).toContainText('Upit je poslan')

  await expect(async () => {
    const res = await request.get(`${process.env.MAILPIT_URL}/api/v1/search`, {
      params: { query: `"${place}"` },
    })
    const { messages } = await res.json()
    expect(messages).toHaveLength(1)
    expect(messages[0].Subject).toContain('Imam zemljište, a ne znam gdje mu je međa.')
    expect(messages[0].ReplyTo[0].Address).toBe('ana@example.com')
  }).toPass()
})

test('greške se prikažu uz polja, a fokus ide na prvo neispravno', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Telefon ili e-mail').fill('nije-adresa')
  await submit(page)
  await expect(page.getByText('Upišite broj telefona ili e-mail')).toBeVisible()
  await expect(page.getByText('Napišite barem jednu rečenicu')).toBeVisible()
  await expect(page.getByLabel('Telefon ili e-mail')).toBeFocused()
  await expect(page.getByLabel('Telefon ili e-mail')).toHaveValue('nije-adresa')
})

test('broj telefona je dovoljan kontakt', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Nešto drugo' }).click()
  await page.getByLabel('Telefon ili e-mail').fill('091 234 5678')
  await page.waitForTimeout(2100)
  await submit(page)
  await expect(page.getByRole('status')).toContainText('Upit je poslan')
})
