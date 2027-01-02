import type { Field, TextField } from 'payload'

import { longText, text } from './text'

/** Nastavak rečenice; u adminu se upisuje u samoj rečenici (SentenceField). */
export const endingField = (): TextField => {
  const field = text('ending', 'Rečenica')
  return {
    ...field,
    admin: {
      ...field.admin,
      components: { Field: '@/components/admin/SentenceField#SentenceField' },
    },
  } as TextField
}

/** Odgovor na rečenicu, istim redom i nazivima kao u istaknutom pojasu na stranici. */
export const answerFields: Field[] = [
  text('title', 'Treba vam …', {
    placeholder: 'Pokazivanje međe',
    help: 'Naziv usluge. Vidi se i u popisu usluga na stranici.',
  }),
  longText('explain', 'Objašnjenje ispod naslova', {
    help: 'Dvije-tri rečenice običnim riječima.',
  }),
  longText('prepare', 'Vi pripremite'),
  longText('work', 'Mi napravimo'),
  longText('done', 'Na kraju'),
]
