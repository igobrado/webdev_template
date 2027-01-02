import type { CollectionConfig } from 'payload'

import { isOwner, isOwnerUser } from '@/access'

// Osobni podaci: javnog pristupa nema. Javna forma sprema kroz server action s overrideAccess.
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: 'Upit', plural: 'Upiti' },
  admin: {
    useAsTitle: 'contact',
    group: false,
    hideAPIURL: true,
    defaultColumns: ['contact', 'sentence', 'place', 'status', 'createdAt'],
    description: 'Upiti poslani s obrasca na stranici. Kad odgovorite, promijenite status.',
    hidden: ({ user }) => !isOwnerUser(user),
    components: { views: { list: { Component: '@/components/admin/Inbox#Inbox' } } },
  },
  defaultSort: '-createdAt',
  access: { read: isOwner, create: isOwner, update: isOwner, delete: isOwner },
  fields: [
    { name: 'contact', type: 'text', required: true, label: 'Telefon ili e-mail' },
    { name: 'sentence', type: 'text', label: 'Odabrana rečenica' },
    { name: 'place', type: 'text', label: 'Mjesto ili čestica' },
    { name: 'message', type: 'textarea', label: 'Poruka' },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      label: 'Status',
      admin: { position: 'sidebar' },
      options: [
        { value: 'new', label: 'Novi' },
        { value: 'answered', label: 'Odgovoreno' },
        { value: 'closed', label: 'Zatvoreno' },
      ],
    },
    {
      name: 'locale',
      type: 'text',
      label: 'Jezik obrasca',
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
