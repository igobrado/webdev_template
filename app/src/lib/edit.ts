import { cleanEnding, lowerFirst, upperFirst, type Sentence } from './sentences'

/** Parametar kojim ekran Stranica u adminu uključuje uređivanje; vrijedi samo uz pregled, dakle uz prijavu. */
export const EDIT_PARAM = 'uredi'
export const EDIT_HEADER = 'x-edit'

/** Podatak koji vlasnik još nije upisao: velika slova u uglatim zagradama, npr. „[IME I PREZIME]”. */
export const BLANK = /\[\p{Lu}[\p{Lu}\d -]+\]/gu

/**
 * Kako se spremljeni tekst razlikuje od prikazanog:
 * `title` je usred rečenice pa počinje malim slovom, `ending` je nastavak rečenice bez točke.
 */
type Shape = 'title' | 'ending'
type Options = { lines?: boolean; shape?: Shape }

/**
 * Oznaka teksta koji se smije pisati izravno na stranici: global (`home`) ili dokument (`services/3`) i put polja.
 * Element smije sadržavati samo taj tekst, bez drugih elemenata.
 */
export const editable = (doc: string, path: string, { lines, shape }: Options = {}) => ({
  'data-edit': `${doc}:${path}`,
  'data-edit-lines': lines ? '' : undefined,
  'data-edit-shape': shape,
})

/** Odgovor je u usluzi, a zajedničko „Nešto drugo” na početnoj. */
export const editableAnswer = (
  { key, isOther }: Sentence,
  field: 'title' | 'explain' | 'prepare' | 'work' | 'done' | 'ending' | 'button',
  options?: Options,
) =>
  isOther
    ? editable('home', `other.${field}`, options)
    : editable(`services/${key}`, field, options)

/** Tekst iz elementa u obliku u kojem se sprema. */
export function readEditable(element: HTMLElement): string {
  const text = element.innerText.replace(/\u00a0/g, ' ').replace(/\r/g, '')
  const value = (
    element.hasAttribute('data-edit-lines') ? text : text.replace(/\s*\n\s*/g, ' ')
  ).trim()
  const shape = element.dataset.editShape as Shape | undefined
  if (shape === 'title') return upperFirst(value)
  return shape === 'ending' ? cleanEnding(value) : value
}

/** Spremljeni tekst u obliku u kojem se vidi na stranici. */
export function shownText(element: HTMLElement, value: string): string {
  const shape = element.dataset.editShape as Shape | undefined
  if (shape === 'title') return lowerFirst(value)
  return shape === 'ending' ? cleanEnding(value) : value
}

/** Stranica → ekran za pisanje. `turn` je jedno pisanje u jednom polju, a `before` tekst prije njega. */
export type PageMessage =
  | { type: 'edit-ready' }
  | { type: 'edit-text'; target: string; value: string; before: string; turn: number }
  | { type: 'edit-act'; act: EditAct; target: string }
  /** traženi tekst se na ovoj stranici ne vidi */
  | { type: 'edit-missing'; target: string }

/** Što se osim teksta mijenja na stranici; `add` gađa kolekciju ili `services/{id početka}`, ostalo dokument. */
export type EditAct = 'add' | 'up' | 'down' | 'remove' | 'photo' | 'drawing'

/** Ekran za pisanje → stranica. */
export type EditorMessage =
  | { type: 'edit-set'; target: string; value: string }
  | { type: 'edit-saved' }
  /** izmjene izvan stranice (poništeno, vraćena verzija): učitaj je ispočetka */
  | { type: 'edit-reload' }
  /** pomakni se do teksta i označi prazno mjesto (ili cijeli tekst) */
  | { type: 'edit-goto'; target: string; blank?: string }
