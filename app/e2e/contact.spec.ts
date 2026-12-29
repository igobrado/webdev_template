import { expect, test, type Page } from '@playwright/test'

// svaki test ima vlastitu "IP adresu" da ograničenje broja upita ne blokira ponovljena pokretanja
test.use({
  extraHTTPHeaders: {
    'x-forwarded-for': `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 254) + 1).join('.')}`,
  },
})

const fill = async (page: Page, name: string) => {
  await page.getByLabel('Ime i prezime').fill(name)
  await page.getByLabel('E-mail').fill('ana@example.com')
  await page.getByLabel('Poruka').fill('Zanima me ponuda za novu stranicu.')
  await page.getByRole('checkbox').check()
}
const submit = (page: Page) => page.getByRole('button', { name: 'Pošalji poruku' }).click()

test('upit se sprema i vlasnik dobije e-mail', async ({ page, request }) => {
  const name = `Test ${Date.now()}`
  await page.goto('/kontakt')
  await fill(page, name)
  await page.waitForTimeout(2100) // kraće od 2 s forma smatra botom
  await submit(page)
  await expect(page.getByRole('status')).toContainText('Poruka je poslana')

  await expect(async () => {
    const res = await request.get(`${process.env.MAILPIT_URL}/api/v1/search`, {
      params: { query: `subject:"${name}"` },
    })
    expect((await res.json()).messages_count).toBe(1)
  }).toPass()
})

test('greške se prikažu uz polja, a fokus ide na prvo neispravno', async ({ page }) => {
  await page.goto('/kontakt')
  await page.getByLabel('E-mail').fill('nije-adresa')
  await submit(page)
  await expect(page.getByText('Upišite ime (najmanje 2 znaka).')).toBeVisible()
  await expect(page.getByLabel('Ime i prezime')).toBeFocused()
  await expect(page.getByLabel('E-mail')).toHaveValue('nije-adresa')
})
