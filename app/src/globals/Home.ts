import type { GlobalConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { answerFields, endingField } from '@/fields/answer'
import { autosavedDrafts } from '@/fields/drafts'
import { longText, section, text } from '@/fields/text'
import { livePreview } from '@/lib/preview'
import { revalidateAfterChange } from '@/lib/revalidate'

const inPair = (...fields: ReturnType<typeof text>[]) => ({ type: 'row' as const, fields })

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Početna stranica',
  admin: {
    group: false,
    hideAPIURL: true,
    description: 'Kartice idu istim redom kao dijelovi stranice, odozgo prema dolje.',
    livePreview: livePreview(),
    // bez objavljene početne stranica bi bila prazna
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
        section(
          'hero',
          'Prvi ekran',
          'Tekstovi oko velike rečenice. Same rečenice, gumbi i odgovori su u izborniku pod „Pitanja i odgovori”.',
          [
            text('intro', 'Tko ste i gdje radite', { help: 'Mali tekst iznad velike rečenice.' }),
            inPair(
              text('hintBefore', 'Uvod prije odabira', { half: true }),
              text('hintAfter', 'Uvod nakon odabira', { half: true }),
            ),
            text('start', 'Prva riječ rečenice', {
              help: 'Zajednička svim rečenicama: „Imam zemljište …”, „Imam kuću …”.',
            }),
            inPair(
              text('subjectLabel', 'Pitanje iznad prvih gumba', { half: true }),
              text('situationLabel', 'Pitanje iznad drugih gumba', { half: true }),
            ),
            text('drawingNote', 'Napomena ispod skice', {
              optional: true,
              help: 'Da nitko ne pomisli da je na skici stvarna čestica.',
            }),
          ],
        ),
        section('answer', 'Odgovor', 'Istaknuti pojas ispod rečenice.', [
          {
            name: 'answerList',
            type: 'ui',
            admin: { components: { Field: '@/components/admin/AnswerList#AnswerList' } },
          },
          {
            type: 'collapsible',
            label: 'Naslovi i gumb, zajednički svim odgovorima',
            fields: [
              text('lead', 'Početak naslova', { help: 'Riječi ispred naziva usluge.' }),
              text('prepareLabel', 'Naslov prvog koraka'),
              text('workLabel', 'Naslov drugog koraka'),
              text('doneLabel', 'Naslov trećeg koraka'),
              text('cta', 'Tekst na gumbu'),
            ],
          },
        ]),
        section(
          'other',
          'Nešto drugo',
          'Zadnji gumb kod svakog izbora, za posjetitelja koji se ne pronalazi u ponuđenom.',
          [text('button', 'Tekst na gumbu'), endingField(), ...answerFields],
        ),
        section(
          'services',
          'Popis usluga',
          'Svijetli dio s popisom. Stavke dolaze iz Pitanja i odgovora.',
          [text('heading', 'Naslov')],
        ),
        section('person', 'Tko dolazi', 'Ovdje se predstavljate posjetitelju.', [
          text('heading', 'Naslov'),
          longText('text', 'Zvanje, ovlaštenje i područje rada', {
            help: 'Jedna do dvije kratke rečenice ispod naslova.',
          }),
          longText('story', 'Predstavite se svojim riječima', {
            help: 'Koliko dugo radite, što najčešće rješavate i kako izgleda posao s vama. Dva-tri kratka odlomka; prazan red počinje novi.',
          }),
          {
            name: 'photo',
            type: 'upload',
            relationTo: 'media',
            label: 'Vaša fotografija',
            admin: {
              description:
                'Najbolje uspravna: vi na terenu, uz instrument. Bez nje se vidi samo tekst.',
            },
          },
        ]),
        section(
          'testimonials',
          'Iskustva',
          'Izjave klijenata. Dodaju se u izborniku pod „Iskustva klijenata”, a ovaj dio se vidi kad je barem jedna objavljena.',
          [text('heading', 'Naslov')],
        ),
        section('inquiry', 'Upit', 'Obrazac na dnu stranice.', [
          {
            type: 'collapsible',
            label: 'Dok rečenica nije odabrana',
            fields: [
              text('headingBefore', 'Naslov'),
              longText('noteBefore', 'Tekst ispod naslova'),
              text('linkBefore', 'Poveznica na vrh stranice'),
              text('messageLabelBefore', 'Naziv polja za poruku'),
            ],
          },
          {
            type: 'collapsible',
            label: 'Kad je rečenica odabrana',
            admin: { description: 'Naslov je tada sama rečenica.' },
            fields: [
              longText('noteAfter', 'Tekst ispod naslova'),
              text('linkAfter', 'Poveznica na vrh stranice'),
              text('messageLabelAfter', 'Naziv polja za poruku'),
            ],
          },
          {
            type: 'collapsible',
            label: 'Polja i gumb',
            fields: [
              text('contactLabel', 'Naziv polja za kontakt'),
              text('placeLabel', 'Naziv polja za mjesto'),
              inPair(
                text('submit', 'Gumb', { half: true }),
                text('sending', 'Gumb dok se šalje', { half: true }),
              ),
              longText('note', 'Napomena ispod gumba'),
              text('phoneLead', 'Tekst iznad telefona', {
                help: 'Vidi se samo ako je telefon upisan u Podacima o firmi.',
              }),
            ],
          },
          {
            type: 'collapsible',
            label: 'Poruka nakon slanja',
            fields: [text('successTitle', 'Naslov'), longText('successText', 'Tekst')],
          },
        ]),
      ],
    },
  ],
  hooks: { afterChange: [revalidateAfterChange] },
}
