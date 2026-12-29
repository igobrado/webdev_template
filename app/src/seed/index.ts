import config from '@payload-config'
import { getPayload } from 'payload'
import sharp from 'sharp'

import { SITE_NAME } from '@/lib/site'
import { lex } from './lexical'

// Demo sadržaj za razvoj i e2e testove. Idempotentno: postojeći korisnici, stranice i početna se ne diraju.
const payload = await getPayload({ config })
const context = { disableRevalidate: true }

type Role = 'owner' | 'editor'

/** Prijevod mora gađati iste retke blokova: prenosi `id` iz spremljenog dokumenta po indeksu. */
function withIds<T>(value: T, saved: unknown): T {
  if (Array.isArray(value) && Array.isArray(saved)) {
    return value.map((item, i) => withIds(item, saved[i])) as T
  }
  if (value && saved && typeof value === 'object' && typeof saved === 'object') {
    const from = saved as Record<string, unknown>
    const out = Object.fromEntries(
      Object.entries(value).map(([key, v]) => [key, withIds(v, from[key])]),
    )
    return (typeof from.id === 'string' ? { ...out, id: from.id } : out) as T
  }
  return value
}

async function seedUser(prefix: string, name: string, role: Role) {
  const email = process.env[`${prefix}_EMAIL`]
  const password = process.env[`${prefix}_PASSWORD`]
  if (!email || !password) return
  const { totalDocs } = await payload.count({
    collection: 'users',
    where: { email: { equals: email } },
  })
  if (totalDocs > 0) return
  await payload.create({ collection: 'users', data: { email, password, name, role }, context })
  console.log(`Stvoren korisnik (${role}): ${email}`)
}

const layout = (locale: 'hr' | 'en') => {
  const t = (hr: string, en: string) => (locale === 'hr' ? hr : en)
  return [
    {
      blockType: 'features' as const,
      heading: t('Što nudimo', 'What we offer'),
      items: [
        {
          title: t('Prva usluga', 'First service'),
          text: t('Kratak opis prve usluge.', 'A short description of the first service.'),
        },
        {
          title: t('Druga usluga', 'Second service'),
          text: t('Kratak opis druge usluge.', 'A short description of the second service.'),
        },
        {
          title: t('Treća usluga', 'Third service'),
          text: t('Kratak opis treće usluge.', 'A short description of the third service.'),
        },
      ],
    },
    {
      blockType: 'contactCta' as const,
      heading: t('Javite nam se', 'Get in touch'),
      text: t('Opišite što trebate i odgovorit ćemo.', 'Tell us what you need and we will reply.'),
    },
  ]
}

async function seedHome() {
  const current = await payload.findGlobal({ slug: 'home', locale: 'hr', depth: 0 })
  if (current.heading) return
  const data = await sharp({
    create: { width: 1600, height: 1200, channels: 3, background: '#c7d2fe' },
  })
    .jpeg()
    .toBuffer()
  const image = await payload.create({
    collection: 'media',
    locale: 'hr',
    data: { alt: 'Privremena slika' },
    file: { data, mimetype: 'image/jpeg', name: 'seed-home.jpg', size: data.length },
    context,
  })
  await payload.update({
    collection: 'media',
    id: image.id,
    locale: 'en',
    data: { alt: 'Placeholder image' },
    context,
  })
  const hr = await payload.updateGlobal({
    slug: 'home',
    locale: 'hr',
    data: {
      heading: SITE_NAME,
      intro: 'Demo sadržaj iz naredbe make seed. Uredite ga u adminu.',
      image: image.id,
      layout: layout('hr'),
    },
    context,
  })
  await payload.updateGlobal({
    slug: 'home',
    locale: 'en',
    data: {
      heading: SITE_NAME,
      intro: 'Demo content created by make seed. Edit it in the admin panel.',
      layout: withIds(layout('en'), hr.layout),
    },
    context,
  })
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'hr',
    data: { contactEmail: process.env.INQUIRY_NOTIFY_TO || 'info@example.com' },
    context,
  })
  console.log('Napunjena početna')
}

type PageText = { slug: string; title: string; intro: string; body: string[] }

async function seedPage(hr: PageText, en: PageText, showInNav: boolean) {
  const { totalDocs } = await payload.count({
    collection: 'pages',
    locale: 'hr',
    where: { slug: { equals: hr.slug } },
  })
  if (totalDocs > 0) return
  const fields = ({ body, ...rest }: PageText) => ({
    ...rest,
    layout: [{ blockType: 'text' as const, content: lex(body) as never }],
  })
  const doc = await payload.create({
    collection: 'pages',
    locale: 'hr',
    data: { ...fields(hr), showInNav, _status: 'published' },
    context,
  })
  await payload.update({
    collection: 'pages',
    id: doc.id,
    locale: 'en',
    data: { ...withIds(fields(en), { layout: doc.layout }), _status: 'published' },
    context,
  })
  console.log(`Stvorena stranica: ${hr.title}`)
}

await seedUser('SEED_ADMIN', 'Vlasnik', 'owner')
await seedUser('SEED_EDITOR', 'Urednik', 'editor')
await seedHome()
await seedPage(
  {
    slug: 'o-nama',
    title: 'O nama',
    intro: 'Tko smo i što radimo.',
    body: ['Ovdje dolazi priča o tvrtki.'],
  },
  {
    slug: 'about',
    title: 'About us',
    intro: 'Who we are and what we do.',
    body: ['The company story goes here.'],
  },
  true,
)
await seedPage(
  {
    slug: 'privatnost',
    title: 'Privatnost',
    intro: 'Predložak: prije objave ga zamijenite stvarnim tekstom.',
    body: ['Ovdje dolazi izjava o obradi osobnih podataka iz kontakt forme.'],
  },
  {
    slug: 'privacy',
    title: 'Privacy',
    intro: 'Template: replace it with the real text before launch.',
    body: ['The statement on processing personal data from the contact form goes here.'],
  },
  true,
)
console.log('Seed gotov.')
process.exit(0)
