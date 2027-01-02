export type AdminLink = { href: string; label: string; hint: string }

const collection = (slug: string) => `/admin/collections/${slug}`
const global = (slug: string) => `/admin/globals/${slug}`

/** Sadržaj stranice, redom kojim ga vlasnik najčešće mijenja. Isti popis je u izborniku i na početnoj ploči. */
export const contentLinks: AdminLink[] = [
  {
    href: global('home'),
    label: 'Početna stranica',
    hint: 'Naslovi, predstavljanje i obrazac',
  },
  {
    href: collection('services'),
    label: 'Pitanja i odgovori',
    hint: 'Što posjetitelj bira i što mu stranica odgovori',
  },
  {
    href: collection('testimonials'),
    label: 'Iskustva klijenata',
    hint: 'Što su klijenti rekli, na početnoj stranici',
  },
  {
    href: collection('stories'),
    label: 'Priče s terena',
    hint: 'Problemi koje ste riješili, na zasebnoj stranici',
  },
  {
    href: global('interface'),
    label: 'Izbornik i poruke',
    hint: 'Izbornik, greške u obrascu i nepostojeća stranica',
  },
  {
    href: collection('pages'),
    label: 'Ostale stranice',
    hint: 'Privatnost, Impressum i nove tekstualne stranice',
  },
  { href: collection('media'), label: 'Slike', hint: 'Sve učitane fotografije i njihovi opisi' },
]

export const companyLinks: AdminLink[] = [
  {
    href: global('site-settings'),
    label: 'Podaci o firmi',
    hint: 'Telefon, podnožje, Google i adresa za upite',
  },
]

/** Ekran na kojem se piše izravno po stranici. */
export const writeHref = '/admin/uredi'
export const inquiriesHref = collection('inquiries')
export const usersHref = collection('users')
export const servicesHref = collection('services')
export const testimonialsHref = collection('testimonials')
export const storiesHref = collection('stories')
export const storiesPageHref = global('stories-page')
export const subjectsHref = collection('subjects')
