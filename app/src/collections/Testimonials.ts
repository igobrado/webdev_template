import type { CollectionConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { autosavedDrafts } from '@/fields/drafts'
import { removedField } from '@/fields/removed'
import { longText, text } from '@/fields/text'
import { livePreview } from '@/lib/preview'
import { revalidateAfterChange, revalidateAfterDelete } from '@/lib/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Iskustvo', plural: 'Iskustva klijenata' },
  admin: {
    useAsTitle: 'author',
    group: false,
    hideAPIURL: true,
    components: {
      views: { list: { Component: '@/components/admin/EntryList#TestimonialList' } },
    },
    livePreview: livePreview(() => ({ section: 'iskustva' })),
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
    longText('quote', 'Što je klijent rekao', {
      help: 'Njegovim riječima, bez navodnika. Objavite tek kad klijent pristane.',
    }),
    text('author', 'Tko je to rekao', { help: 'Ime, ili opis poput „vlasnica kuće”.' }),
    text('detail', 'Posao i mjesto', { optional: true, placeholder: 'Parcelacija, Vrbovec' }),
    removedField,
  ],
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
}
