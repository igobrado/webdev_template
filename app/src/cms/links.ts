/** Ekran sa stranicom i postavkama; na njega vodi i sam /admin (preusmjeravanje u next.config.ts). */
export const siteHref = '/admin/uredi'
export const settingsHref = `${siteHref}?dio=postavke`

export const collectionHref = (slug: string) => `/admin/collections/${slug}`
export const globalHref = (slug: string) => `/admin/globals/${slug}`

export const inquiriesHref = collectionHref('inquiries')
export const usersHref = collectionHref('users')
