// Dogovor između stranice i ekrana za uređivanje oko nje.

/** Parametar kojim admin traži skicu; `proxy.ts` ga prosljeđuje kao header, a vrijedi samo uz prijavu. */
export const PREVIEW_PARAM = 'preview'
export const PREVIEW_HEADER = 'x-preview'

/** Parametar kojim ekran Stranica u adminu uključuje uređivanje; vrijedi samo uz pregled, dakle uz prijavu. */
export const EDIT_PARAM = 'uredi'
export const EDIT_HEADER = 'x-edit'

/** Podatak koji vlasnik još nije upisao: velika slova u uglatim zagradama, npr. „[IME I PREZIME]”. */
export const BLANK = /\[\p{Lu}[\p{Lu}\d -]+\]/gu

/** Kad se spremljeni tekst razlikuje od prikazanog (npr. usred rečenice počinje malim slovom). */
export type Shape = { toSaved: (shown: string) => string; toShown: (saved: string) => string }
export type Shapes = Record<string, Shape>

type Options = { lines?: boolean; /** ključ iz `Shapes` projekta */ shape?: string }

/**
 * Oznaka teksta koji se smije pisati izravno na stranici: global (`home`) ili dokument (`services/3`) i put polja.
 * Element smije sadržavati samo taj tekst, bez drugih elemenata.
 */
export const editable = (doc: string, path: string, { lines, shape }: Options = {}) => ({
  'data-edit': `${doc}:${path}`,
  'data-edit-lines': lines ? '' : undefined,
  'data-edit-shape': shape,
})

/** Tekst iz elementa u obliku u kojem se sprema. */
export function readEditable(element: HTMLElement, shapes: Shapes = {}): string {
  const text = element.innerText.replace(/\u00a0/g, ' ').replace(/\r/g, '')
  const value = (
    element.hasAttribute('data-edit-lines') ? text : text.replace(/\s*\n\s*/g, ' ')
  ).trim()
  return shapes[element.dataset.editShape ?? '']?.toSaved(value) ?? value
}

/** Spremljeni tekst u obliku u kojem se vidi na stranici. */
export function shownText(element: HTMLElement, value: string, shapes: Shapes = {}): string {
  return shapes[element.dataset.editShape ?? '']?.toShown(value) ?? value
}

/** Stranica → ekran za pisanje. `turn` je jedno pisanje u jednom polju, a `before` tekst prije njega. */
export type PageMessage =
  | { type: 'edit-ready' }
  | { type: 'edit-text'; target: string; value: string; before: string; turn: number }
  | { type: 'edit-act'; act: EditAct; target: string }
  /** traženi tekst se na ovoj stranici ne vidi */
  | { type: 'edit-missing'; target: string }

/** `add` gađa kolekciju ili `services/{id skupine}`, `photo` i `choose` polje (`home:person.photo`), ostalo dokument. */
export type EditAct = 'add' | 'up' | 'down' | 'remove' | 'photo' | 'choose'

/** Ekran za pisanje → stranica. */
export type EditorMessage =
  | { type: 'edit-set'; target: string; value: string }
  | { type: 'edit-saved' }
  /** izmjene izvan stranice (poništeno, vraćena verzija): učitaj je ispočetka */
  | { type: 'edit-reload' }
  /** pomakni se do teksta i označi prazno mjesto (ili cijeli tekst) */
  | { type: 'edit-goto'; target: string; blank?: string }
  | PickMessage

/** Prikaži stavku koja se na stranici bira (npr. rečenicu). */
export type PickMessage = { type: 'cms-pick'; key: string }
