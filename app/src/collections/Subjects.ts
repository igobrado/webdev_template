import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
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
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  fields: [
    text('label', 'Tekst na gumbu', { placeholder: 'Zemljište' }),
    text('word', 'Riječ u rečenici', {
      placeholder: 'zemljište',
      help: 'Dolazi iza riječi „Imam”, pa pazite na padež: „Imam kuću”.',
    }),
  ],
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
}
