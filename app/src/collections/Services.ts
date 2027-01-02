import type { CollectionConfig, TextField } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { answerFields, endingField } from '@/fields/answer'
import { autosavedDrafts, removedField } from '@/cms/fields'
import { slugField } from '@/fields/slug'
import { longText, text } from '@/fields/text'
import { DEFAULT_DRAWING, DRAWINGS } from '@/lib/drawings'
import { buttonFromEnding } from '@/lib/ending'
import { livePreview } from '@/lib/preview'
import { revalidateAfterChange, revalidateAfterDelete } from '@/lib/revalidate'
import { slugify } from '@/lib/slugify'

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

/** Nastaje pri prvoj objavi, a ne dok se naslov još tipka; poslije se ne mijenja jer Google pamti adresu. */
const serviceSlug = {
  ...slugField('services'),
  label: 'Adresa stranice usluge',
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value)
        const title = data?.pageTitle || data?.title
        return data?._status === 'published' && title ? slugify(title) : value
      },
    ],
  },
  admin: {
    position: 'sidebar',
    description:
      'Popuni se sama pri prvoj objavi. Poslije je ne mijenjajte jer Google pamti adresu.',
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
    {
      name: 'drawing',
      type: 'select',
      label: 'Skica uz rečenicu',
      required: true,
      defaultValue: DEFAULT_DRAWING,
      options: Object.entries(DRAWINGS).map(([value, label]) => ({ value, label })),
      admin: {
        isClearable: false,
        description:
          'Crtež čestice uz veliku rečenicu. Svjetlija ploha je ono na što se posao odnosi.',
      },
    },
    { type: 'collapsible', label: '2. Stranica odgovara', fields: answerFields },
    {
      type: 'collapsible',
      label: '3. Stranica usluge, za Google',
      admin: {
        initCollapsed: true,
        description:
          'Svaka usluga ima i svoju stranicu s istim odgovorom, da je ljudi mogu pronaći.',
      },
      fields: [
        text('pageTitle', 'Naslov stranice', {
          optional: true,
          placeholder: 'Parcelacija zemljišta',
          help: 'Riječi koje bi netko upisao u Google. Ako je prazno, koristi se naziv usluge.',
        }),
        longText('more', 'Dodatni tekst', {
          optional: true,
          help: 'Što klijenti najčešće pitaju o ovoj usluzi. Vidi se samo na stranici usluge.',
        }),
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
          label: 'Fotografija',
          admin: {
            description:
              'Nije obavezna. Vidi se na stranici usluge i kad netko podijeli poveznicu. Najbolje vodoravna, široka barem 1200 px.',
          },
        },
      ],
    },
    serviceSlug,
    removedField,
  ],
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
}
