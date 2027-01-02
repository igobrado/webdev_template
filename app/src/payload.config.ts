import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { hr } from '@payloadcms/translations/languages/hr'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Inquiries } from './collections/Inquiries'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Services } from './collections/Services'
import { Stories } from './collections/Stories'
import { Subjects } from './collections/Subjects'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { Home } from './globals/Home'
import { Interface } from './globals/Interface'
import { SiteSettings } from './globals/SiteSettings'
import { StoriesPage } from './globals/StoriesPage'
import { defaultLocale } from './i18n/config'
import { SITE_NAME } from './lib/site'
import { migrations } from './migrations'
import { seedContent } from './seed/content'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const smtpUser = process.env.SMTP_USER

const config = buildConfig({
  serverURL: process.env.SITE_URL,
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    dateFormat: 'd. M. yyyy. HH:mm',
    meta: { titleSuffix: ` · ${SITE_NAME}` },
    theme: 'light',
    // zadano je Gravatar, koji bi hash e-maila slao vanjskom servisu
    avatar: 'default',
    livePreview: {
      breakpoints: [
        { name: 'mobile', label: 'Mobitel', width: 390, height: 780 },
        { name: 'desktop', label: 'Računalo', width: 1440, height: 900 },
      ],
    },
    components: {
      providers: ['@/components/admin/Font#Font', '@/components/admin/PreviewFollow#PreviewFollow'],
      graphics: { Logo: '@/components/admin/Brand#Logo', Icon: '@/components/admin/Brand#Icon' },
      // vlastita gornja traka umjesto Payloadovog bočnog izbornika
      Nav: '@/components/admin/Nothing#Nothing',
      header: ['@/components/admin/FormBar#FormBar'],
      views: {
        write: { Component: '@/components/admin/PageEditView#PageEditView', path: '/uredi' },
      },
    },
  },
  // jezici sadržaja; isti kodovi kao u i18n/config.ts
  localization: {
    locales: [
      { code: 'hr', label: 'Hrvatski' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale,
    fallback: true,
  },
  // jezik sučelja admina
  i18n: {
    supportedLanguages: { hr },
    fallbackLanguage: 'hr',
    translations: {
      hr: {
        general: { createNew: 'Dodaj' },
        upload: { bulkUpload: 'Dodaj više slika' },
      },
    },
  },
  collections: [Services, Subjects, Testimonials, Stories, Pages, Media, Inquiries, Users],
  globals: [Home, StoriesPage, SiteSettings, Interface],
  editor: lexicalEditor(),
  // stranica koristi Local API; REST treba samo adminu
  graphQL: { disable: true },
  email: nodemailerAdapter({
    defaultFromAddress: process.env.MAIL_FROM_ADDRESS || 'info@example.com',
    defaultFromName: SITE_NAME,
    // stranica mora raditi i kad je mail server nedostupan
    skipVerify: true,
    transportOptions: {
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      ...(smtpUser ? { auth: { user: smtpUser, pass: process.env.SMTP_PASS } } : {}),
    },
  }),
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // u produkciji se migracije izvršavaju pri startu; u devu se shema sinkronizira sama (push)
    prodMigrations: migrations,
  }),
  // prazna produkcijska baza dobiva početne tekstove, da vlasnik uređuje gotovu stranicu, a ne prazna polja
  onInit: async (payload) => {
    if (process.env.NODE_ENV === 'production') await seedContent(payload)
  },
  sharp,
  plugins: [
    seoPlugin({
      collections: ['pages'],
      uploadsCollection: 'media',
      tabbedUI: true,
      fields: ({ defaultFields }) =>
        defaultFields.map((field) =>
          'name' in field && (field.name === 'title' || field.name === 'description')
            ? { ...field, localized: true }
            : field,
        ),
      generateTitle: ({ doc }) => `${doc?.title ?? ''} · ${SITE_NAME}`,
    }),
  ],
})

// Prijava u admin s mobitela na kućnoj mreži, samo u devu: preko http://<IP> preglednik ne šalje Sec-Fetch-Site,
// pa bi Payload uz popis `csrf` odbacio kolačić sesije. U produkciji popis ostaje.
export default process.env.NODE_ENV === 'development'
  ? config.then((c) => ({ ...c, csrf: [] }))
  : config
