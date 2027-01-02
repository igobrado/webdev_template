const collection = (slug: string) => `/admin/collections/${slug}`
const global = (slug: string) => `/admin/globals/${slug}`

/** Ekran sa stranicom i postavkama; na njega vodi i sam /admin. */
export const siteHref = '/admin/uredi'
export const settingsHref = `${siteHref}?dio=postavke`
export const inquiriesHref = collection('inquiries')
export const usersHref = collection('users')
export const servicesHref = collection('services')
export const testimonialsHref = collection('testimonials')
export const storiesHref = collection('stories')
export const storiesPageHref = global('stories-page')
export const subjectsHref = collection('subjects')

/** Obrasci za sve što se rijetko mijenja; popis je u Postavkama. */
export const formLinks: { href: string; label: string; hint: string }[] = [
  {
    href: servicesHref,
    label: 'Pitanja i odgovori',
    hint: 'Novi izbor uz „Što imate?”, premještanje rečenice i adresa usluge',
  },
  { href: global('home'), label: 'Početna', hint: 'Svi tekstovi, i oni koji se rijetko vide' },
  { href: storiesHref, label: 'Priče s terena', hint: 'Veza priče s rečenicom na početnoj' },
  { href: testimonialsHref, label: 'Iskustva klijenata', hint: 'Popis svih izjava' },
  {
    href: collection('pages'),
    label: 'Tekstualne stranice',
    hint: 'Nova stranica, odlomci, poveznice i mjesto u izborniku',
  },
  { href: collection('media'), label: 'Slike', hint: 'Sve učitane fotografije i njihovi opisi' },
  { href: global('interface'), label: 'Izbornik i poruke', hint: 'Kratki tekstovi svih stranica' },
  {
    href: global('site-settings'),
    label: 'Podaci o firmi',
    hint: 'Sva polja, i slika za dijeljenje',
  },
]
