import type { GlobalConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { autosavedDrafts } from '@/fields/drafts'
import { longText, section, text } from '@/fields/text'
import { livePreview } from '@/lib/preview'
import { revalidateAfterChange } from '@/lib/revalidate'

export const Interface: GlobalConfig = {
  slug: 'interface',
  label: 'Izbornik i poruke',
  admin: {
    group: false,
    hideAPIURL: true,
    description: 'Kratki tekstovi koji se ponavljaju na svim stranicama.',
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
      type: 'tabs',
      tabs: [
        section('nav', 'Izbornik i gumbi', 'Vrh stranice i traka na dnu mobitela.', [
          text('services', 'Poveznica na usluge'),
          text('person', 'Poveznica na „Tko dolazi”'),
          text('stories', 'Poveznica na priče', {
            help: 'Vidi se kad je objavljena barem jedna priča.',
          }),
          text('inquiry', 'Poveznica na upit'),
          text('call', 'Gumb za poziv'),
          text('write', 'Gumb za upit', { help: 'Na mobitelu i na ostalim stranicama.' }),
          text('skip', 'Preskakanje izbornika', {
            help: 'Vidi se samo kad se posjetitelj kreće tipkovnicom.',
          }),
        ]),
        section('errors', 'Greške u obrascu', 'Što posjetitelj vidi kad upit nije poslan.', [
          text('contact', 'Neispravan telefon ili e-mail'),
          text('message', 'Nedostaje poruka'),
          text('fix', 'Poruka iznad obrasca'),
          text('tooFast', 'Prebrzo slanje'),
          text('rateLimit', 'Previše upita'),
          text('generic', 'Upit nije spremljen'),
        ]),
        section('notFound', 'Nepostojeća stranica', 'Kad posjetitelj otvori krivu adresu.', [
          text('title', 'Naslov'),
          longText('text', 'Tekst'),
          text('home', 'Gumb'),
        ]),
      ],
    },
  ],
  hooks: { afterChange: [revalidateAfterChange] },
}
