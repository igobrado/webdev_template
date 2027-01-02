import { DEFAULT_DRAWING, type DrawingKey } from '@/lib/drawings'
import type { Home, Service, Subject } from '@/payload-types'

/** Jedna rečenica na početnoj ("Imam kuću, a nema je u katastru.") i odgovor na nju. */
export type Sentence = {
  /** id usluge ili `drugo-{id početka}` */
  key: string
  subjectId: number
  start: string
  word: string
  ending: string
  button: string
  title: string
  explain: string
  prepare: string
  work: string
  done: string
  /** skica čestice uz rečenicu */
  drawing: DrawingKey
  /** zajednički odgovor "Nešto drugo"; ne ide u popis usluga */
  isOther: boolean
}

/** Nastavak počinje zarezom ili riječju; razmak i točku dodajemo sami da ih vlasnik ne mora pogoditi. */
export const cleanEnding = (value: string | null | undefined): string => {
  const ending = (value ?? '').trim().replace(/\.$/, '')
  return ending && !/^[,;:–]/.test(ending) ? ` ${ending}` : ending
}

export const sentenceText = ({ start, word, ending }: Sentence): string =>
  `${start} ${word}${ending}.`

/** "Pokazivanje međe" → "pokazivanje međe"; kratice poput GNSS ostaju. */
export const lowerFirst = (value: string): string =>
  /^\p{Lu}\p{Ll}/u.test(value) ? value.charAt(0).toLowerCase() + value.slice(1) : value

/** Obrnuto od `lowerFirst`, za spremanje. */
export const upperFirst = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1)

type Input = { home: Home; subjects: Subject[]; services: Service[] }

/** "a nema je u katastru": nastavak za popis u kojem početak već piše iznad. */
export const endingText = ({ ending }: Sentence): string => ending.replace(/^[\s,;:–]+/, '')

/** Sve rečenice redom iz admina: po početku, a zadnja u svakoj skupini je "Nešto drugo". */
export function buildSentences({ home, subjects, services }: Input): Sentence[] {
  return subjects.flatMap((subject) => {
    const make = (
      key: string,
      from: Partial<Service> | Home['other'],
      isOther: boolean,
      drawing: DrawingKey = DEFAULT_DRAWING,
    ) => ({
      key,
      subjectId: subject.id,
      start: home.hero?.start ?? '',
      word: subject.word ?? '',
      ending: cleanEnding(from?.ending),
      button: from?.button ?? '',
      title: from?.title ?? '',
      explain: from?.explain ?? '',
      prepare: from?.prepare ?? '',
      work: from?.work ?? '',
      done: from?.done ?? '',
      drawing,
      isOther,
    })
    const own = services
      .filter(({ subject: ref }) => (typeof ref === 'object' ? ref?.id : ref) === subject.id)
      .map((service) => make(String(service.id), service, false, service.drawing))
    return home.other?.button ? [...own, make(`drugo-${subject.id}`, home.other, true)] : own
  })
}
