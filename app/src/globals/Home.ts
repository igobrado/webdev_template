import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { layoutBlocks } from '@/blocks'
import { requiredInDefaultLocale } from '@/fields/validators'
import { revalidateAfterChange } from '@/lib/revalidate'

export const Home: GlobalConfig = {
  slug: 'home',
  label: { hr: 'Početna', en: 'Home page' },
  admin: { group: { hr: 'Sadržaj', en: 'Content' } },
  access: { read: anyone, update: authenticated },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      validate: requiredInDefaultLocale,
      label: { hr: 'Glavni naslov', en: 'Main heading' },
    },
    { name: 'intro', type: 'textarea', localized: true, label: { hr: 'Uvod', en: 'Intro' } },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: { hr: 'Glavna slika', en: 'Main image' },
    },
    layoutBlocks,
  ],
  hooks: { afterChange: [revalidateAfterChange] },
}
