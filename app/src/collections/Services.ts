import type { CollectionConfig, TextField } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { answerFields, endingField } from '@/fields/answer'
import { autosavedDrafts } from '@/fields/drafts'
import { text } from '@/fields/text'
import { buttonFromEnding } from '@/lib/ending'
import { livePreview } from '@/lib/preview'
import { revalidateAfterChange, revalidateAfterDelete } from '@/lib/revalidate'

/** Ne prikazuje se: nastaje iz rečenice, pa se isti tekst ne upisuje dvaput. */
const buttonField = {
  ...text('button', 'Tekst na gumbu'),
  validate: undefined,
  admin: { hidden: true },
  hooks: {
    beforeValidate: [
      ({ siblingData, value }) =>
        siblingData.ending === undefined ? value : buttonFromEnding(siblingData.ending) || null,
    ],
  },
} as TextField

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Rečenica', plural: 'Pitanja i odgovori' },
  admin: {
    useAsTitle: 'title',
    group: false,
    hideAPIURL: true,
    components: {
      views: { list: { Component: '@/components/admin/Questions#Questions' } },
      edit: { beforeDocumentControls: ['@/components/admin/AnswerEditor#AnswerEditor'] },
    },
    livePreview: livePreview(({ id }) => ({ service: id as number })),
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
    {
      type: 'collapsible',
      label: '1. Posjetitelj kaže',
      fields: [
        endingField(),
        buttonField,
        {
          name: 'subject',
          type: 'relationship',
          relationTo: 'subjects',
          required: true,
          label: 'Što posjetitelj ima',
          // bira se u rečenici; vrijednost stiže s ekrana Pitanja i odgovori (?pocetak=…)
          admin: { hidden: true },
          defaultValue: ({ req }) => Number(req?.query?.pocetak) || undefined,
        },
      ],
    },
    { type: 'collapsible', label: '2. Stranica odgovara', fields: answerFields },
  ],
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
}
