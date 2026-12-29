import type { GlobalConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { autosavedDrafts } from '@/fields/drafts'
import { longText, text } from '@/fields/text'
import { livePreview } from '@/lib/preview'
import { revalidateAfterChange } from '@/lib/revalidate'

/** Tekstovi oko priča; same priče su u collections/Stories.ts. */
export const StoriesPage: GlobalConfig = {
  slug: 'stories-page',
  label: 'Naslovi na stranici Priče s terena',
  admin: {
    group: false,
    hideAPIURL: true,
    description: 'Zajednički svim pričama. Same priče su u izborniku pod „Priče s terena”.',
    livePreview: livePreview(() => ({ key: 'stories' })),
    components: { elements: { UnpublishButton: '@/components/admin/Nothing#Nothing' } },
  },
  access: { read: authenticatedOrPublished, update: authenticated },
  versions: { ...autosavedDrafts, max: 50 },
  fields: [
    text('title', 'Naslov stranice'),
    longText('intro', 'Uvod', { optional: true }),
    text('problemLabel', 'Naslov iznad problema'),
    text('workLabel', 'Naslov iznad onoga što ste napravili'),
    text('resultLabel', 'Naslov iznad završetka'),
    text('sameLead', 'Uvod u poveznicu na rečenicu', {
      help: 'Vidi se kad je uz priču odabrana ista situacija na početnoj.',
    }),
    text('closing', 'Naslov na dnu stranice', { help: 'Iznad gumba za upit.' }),
  ],
  hooks: { afterChange: [revalidateAfterChange] },
}
