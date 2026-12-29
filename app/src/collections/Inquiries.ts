import type { CollectionConfig } from 'payload'

import { isOwner, isOwnerUser } from '@/access'

// Osobni podaci: javnog pristupa nema. Javna forma sprema kroz server action s overrideAccess.
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: {
    singular: { hr: 'Upit', en: 'Enquiry' },
    plural: { hr: 'Upiti', en: 'Enquiries' },
  },
  admin: {
    useAsTitle: 'name',
    group: { hr: 'Upiti', en: 'Enquiries' },
    defaultColumns: ['name', 'email', 'status', 'createdAt'],
    hidden: ({ user }) => !isOwnerUser(user),
  },
  defaultSort: '-createdAt',
  access: { read: isOwner, create: isOwner, update: isOwner, delete: isOwner },
  fields: [
    { name: 'name', type: 'text', required: true, label: { hr: 'Ime', en: 'Name' } },
    { name: 'email', type: 'email', required: true, label: 'E-mail' },
    { name: 'message', type: 'textarea', required: true, label: { hr: 'Poruka', en: 'Message' } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      label: 'Status',
      admin: { position: 'sidebar' },
      options: [
        { value: 'new', label: { hr: 'Novi', en: 'New' } },
        { value: 'answered', label: { hr: 'Odgovoreno', en: 'Answered' } },
        { value: 'closed', label: { hr: 'Zatvoreno', en: 'Closed' } },
      ],
    },
    {
      name: 'locale',
      type: 'text',
      label: { hr: 'Jezik forme', en: 'Form language' },
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
