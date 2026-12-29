import type { CollectionConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { layoutBlocks } from '@/blocks'
import { slugField } from '@/fields/slug'
import { autosavedDrafts } from '@/fields/drafts'
import { requiredInDefaultLocale } from '@/fields/validators'
import { livePreview } from '@/lib/preview'
import { revalidateAfterChange, revalidateAfterDelete } from '@/lib/revalidate'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    singular: 'Stranica',
    plural: 'Ostale stranice',
  },
  admin: {
    useAsTitle: 'title',
    group: false,
    hideAPIURL: true,
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    description: 'Tekstualne stranice poput Privatnosti i Impressuma.',
    livePreview: livePreview(({ slug }) =>
      typeof slug === 'string' && slug ? { key: 'page', slug } : {},
    ),
  },
  access: {
    read: authenticatedOrPublished,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { ...autosavedDrafts, maxPerDoc: 30 },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      validate: requiredInDefaultLocale,
      label: 'Naslov',
    },
    {
      name: 'intro',
      type: 'textarea',
      localized: true,
      label: 'Uvod',
    },
    layoutBlocks,
    slugField('pages'),
    {
      name: 'showInNav',
      type: 'checkbox',
      defaultValue: false,
      label: 'Prikaži u izborniku',
      admin: { position: 'sidebar' },
    },
    {
      name: 'showInFooter',
      type: 'checkbox',
      defaultValue: true,
      label: 'Prikaži u podnožju',
      admin: { position: 'sidebar' },
    },
  ],
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
}
