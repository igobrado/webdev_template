import type { CollectionConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { autosavedDrafts } from '@/fields/drafts'
import { removedField } from '@/fields/removed'
import { longText, text } from '@/fields/text'
import { livePreview, storyAnchor } from '@/lib/preview'
import { revalidateAfterChange, revalidateAfterDelete } from '@/lib/revalidate'

export const Stories: CollectionConfig = {
  slug: 'stories',
  labels: { singular: 'Priča', plural: 'Priče s terena' },
  admin: {
    useAsTitle: 'title',
    group: false,
    hideAPIURL: true,
    components: { views: { list: { Component: '@/components/admin/EntryList#StoryList' } } },
    livePreview: livePreview(({ id }) => ({
      key: 'stories',
      section: id ? storyAnchor(id as number) : undefined,
    })),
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
    text('title', 'Naslov', { placeholder: 'Kuća koje nije bilo u katastru' }),
    text('place', 'Mjesto i godina', {
      optional: true,
      placeholder: 'Vrbovec, 2026.',
      help: 'Bez imena klijenta i točne adrese, osim ako je pristao.',
    }),
    longText('problem', 'Što je bio problem'),
    longText('work', 'Što ste napravili'),
    longText('result', 'Kako je završilo'),
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      label: 'Fotografija',
      admin: { description: 'Nije obavezna. Najbolje vodoravna, široka barem 1200 px.' },
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      label: 'Ista situacija na početnoj',
      admin: {
        allowCreate: false,
        allowEdit: false,
        description: 'Ispod priče se pojavi poveznica na tu rečenicu i odgovor.',
      },
    },
    removedField,
  ],
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
}
