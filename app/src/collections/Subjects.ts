import type { CollectionConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { autosavedDrafts } from '@/fields/drafts'
import { text } from '@/fields/text'
import { revalidateAfterChange, revalidateAfterDelete } from '@/lib/revalidate'

export const Subjects: CollectionConfig = {
  slug: 'subjects',
  labels: { singular: 'Izbor', plural: 'Što posjetitelj ima' },
  admin: {
    useAsTitle: 'label',
    group: false,
    hideAPIURL: true,
    defaultColumns: ['label', 'word'],
    description: 'Gumb ispod pitanja „Što imate?” na početnoj stranici.',
  },
  orderable: true,
  access: {
    read: authenticatedOrPublished,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { ...autosavedDrafts, maxPerDoc: 30 },
  fields: [
    text('label', 'Tekst na gumbu', { placeholder: 'Zemljište' }),
    text('word', 'Riječ u rečenici', {
      placeholder: 'zemljište',
      help: 'Dolazi iza riječi „Imam”, pa pazite na padež: „Imam kuću”.',
    }),
  ],
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
}
