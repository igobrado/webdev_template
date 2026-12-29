// Ime stranice; mijenja ga `make init`. Domena i ostalo dolaze iz okoline (SITE_URL).
export const SITE_NAME = 'Nova stranica'

/** Javni URL bez završne kose crte. Čita se pri zahtjevu, pa isti image radi u devu i produkciji. */
export const siteUrl = (): string =>
  (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')

export const absoluteUrl = (path: string): string => siteUrl() + path
