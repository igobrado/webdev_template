import type { CollectionConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { layoutBlocks } from '@/blocks'
import { slugField } from '@/fields/slug'
import { requiredInDefaultLocale } from '@/fields/validators'
import { revalidateAfterChange, revalidateAfterDelete } from '@/lib/revalidate'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    singular: { hr: 'Stranica', en: 'Page' },
    plural: { hr: 'Stranice', en: 'Pages' },
  },
  admin: {
    useAsTitle: 'title',
    group: { hr: 'Sadržaj', en: 'Content' },
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
  },
  access: {
    read: authenticatedOrPublished,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: true },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      validate: requiredInDefaultLocale,
      label: { hr: 'Naslov', en: 'Title' },
    },
    {
      name: 'intro',
      type: 'textarea',
      localized: true,
      label: { hr: 'Uvod', en: 'Intro' },
    },
    layoutBlocks,
    slugField('pages'),
    {
      name: 'showInNav',
      type: 'checkbox',
      defaultValue: false,
      label: { hr: 'Prikaži u izborniku', en: 'Show in navigation' },
      admin: { position: 'sidebar' },
    },
  ],
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
}
