import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const PAGES = ['/', '/o-nama', '/kontakt', '/en', '/en/about', '/en/contact', '/ne-postoji']

for (const path of PAGES) {
  test(`pristupačnost i raspored: ${path}`, async ({ page }) => {
    await page.goto(path)
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' '))}`)).toEqual([])

    const levels = await page
      .locator('h1,h2,h3,h4,h5,h6')
      .evaluateAll((all) => all.map((h) => Number(h.tagName[1])))
    expect(levels.filter((l) => l === 1)).toHaveLength(1)
    levels.forEach((l, i) => expect(l).toBeLessThanOrEqual((levels[i - 1] ?? 0) + 1))

    await page.setViewportSize({ width: 320, height: 640 })
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, 'vodoravni skrol na 320 px').toBeLessThanOrEqual(0)
  })
}

test('prebacivač jezika vodi na istu stranicu i mijenja <html lang>', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'O nama' }).click()
  await expect(page).toHaveURL('/o-nama')
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL('/en/about')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About us')
})

test('404 vraća status 404 na jeziku adrese', async ({ page }) => {
  for (const [path, title] of [
    ['/ne-postoji', 'Stranica nije pronađena'],
    ['/a/b/c', 'Stranica nije pronađena'],
    ['/en/a/b', 'Page not found'],
  ]) {
    const res = await page.goto(path)
    expect(res?.status(), path).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  }
})

test('SEO: canonical, hreflang, sitemap i redirect s /hr', async ({ page, request, baseURL }) => {
  await page.goto('/en/about')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${baseURL}/en/about`)
  await expect(page.locator('link[hreflang=hr]')).toHaveAttribute('href', `${baseURL}/o-nama`)
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).toContain(`<loc>${baseURL}/o-nama</loc>`)
  expect(sitemap).toContain(`<loc>${baseURL}/en/about</loc>`)
  const redirect = await request.get('/hr/kontakt', { maxRedirects: 0 })
  expect(redirect.status()).toBe(308)
  expect(new URL(redirect.headers().location, baseURL).pathname).toBe('/kontakt')
})
