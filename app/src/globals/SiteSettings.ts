import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateAfterChange } from '@/lib/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: { hr: 'Postavke stranice', en: 'Site settings' },
  admin: { group: { hr: 'Postavke', en: 'Settings' } },
  access: { read: anyone, update: authenticated },
  fields: [
    { name: 'contactEmail', type: 'email', label: { hr: 'Kontakt e-mail', en: 'Contact e-mail' } },
    { name: 'phone', type: 'text', label: { hr: 'Telefon', en: 'Phone' } },
    {
      name: 'inquiryNotifyTo',
      type: 'email',
      label: { hr: 'Primatelj novih upita', en: 'Enquiry recipient' },
      // nije javan podatak, a global čita svatko
      access: { read: ({ req: { user } }) => Boolean(user) },
      admin: {
        description: {
          hr: 'Ako je prazno, koristi se adresa iz konfiguracije servera.',
          en: 'If empty, the address from the server configuration is used.',
        },
      },
    },
    {
      name: 'seo',
      type: 'group',
      label: { hr: 'Zadani SEO', en: 'Default SEO' },
      fields: [
        {
          name: 'description',
          type: 'textarea',
          localized: true,
          label: { hr: 'Opis za tražilice', en: 'Description for search engines' },
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: { hr: 'Slika za dijeljenje (1200×630)', en: 'Share image (1200×630)' },
        },
      ],
    },
  ],
  hooks: { afterChange: [revalidateAfterChange] },
}
