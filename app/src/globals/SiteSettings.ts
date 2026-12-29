import type { GlobalConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { autosavedDrafts } from '@/fields/drafts'
import { longText, text } from '@/fields/text'
import { livePreview } from '@/lib/preview'
import { revalidateAfterChange } from '@/lib/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Podaci o firmi',
  admin: {
    group: false,
    hideAPIURL: true,
    description: 'Telefon, podnožje, tekst za Google i adresa na koju stižu upiti.',
    livePreview: livePreview(),
    components: {
      elements: {
        UnpublishButton: '@/components/admin/Nothing#Nothing',
        beforeDocumentControls: ['@/components/admin/AnswerEditor#AnswerEditor'],
      },
    },
  },
  access: { read: authenticatedOrPublished, update: authenticated },
  versions: { ...autosavedDrafts, max: 50 },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      required: true,
      label: 'Ime',
      admin: { description: 'U kartici preglednika i kod dijeljenja poveznice.' },
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Telefon',
      admin: {
        placeholder: '+385 91 234 5678',
        description: 'Kad je upisan, na stranici se pojave gumbi za poziv.',
      },
    },
    { name: 'contactEmail', type: 'email', label: 'E-mail u podnožju' },
    text('footer', 'Redak u podnožju', { help: 'Puni naziv firme, adresa i OIB.' }),
    {
      name: 'inquiryNotifyTo',
      type: 'email',
      label: 'Kome stižu novi upiti',
      // nije javan podatak, a global čita svatko
      access: { read: ({ req: { user } }) => Boolean(user) },
      admin: {
        description: 'Ne vidi se na stranici. Ako je prazno, koristi se adresa zadana na serveru.',
      },
    },
    {
      name: 'seo',
      type: 'group',
      label: 'Google i dijeljenje',
      fields: [
        text('title', 'Naslov u Googleu', { help: 'Do 60 znakova. Naslov početne stranice.' }),
        longText('description', 'Opis u Googleu', {
          help: 'Jedna-dvije rečenice, do 155 znakova.',
        }),
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Slika kod dijeljenja poveznice (1200 × 630)',
        },
      ],
    },
  ],
  hooks: { afterChange: [revalidateAfterChange] },
}
