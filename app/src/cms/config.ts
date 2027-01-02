import type { ComponentType } from 'react'

import type { RouteKey } from '@/i18n/routes'

// Sve što CMS mora znati o pojedinoj stranici; vrijednosti su u `src/cms.config.ts`. Ostalo (prijevodi, slike, veze,
// ponuđeni izbori) CMS pročita iz Payload sheme, pa se ovdje ne ponavlja.

/** Polje u Postavkama; `target` je dokument i put polja, npr. `site-settings:phone`. */
export type SettingField = {
  target: string
  label: string
  help?: string
  placeholder?: string
  lines?: boolean
  type?: 'email' | 'tel' | 'url'
}

export type SettingSection = { key: string; title: string; hint: string; fields: SettingField[] }

/** Naziv polja u popisu promjena, malim slovom; bez njega se koristi naziv iz Payload sheme. */
type Labels = Record<string, string>

export type GlobalConfig = {
  label: string
  /** naziv dijela stranice po prvom dijelu puta polja, npr. `hero` */
  sections?: Labels
}

export type CollectionConfig = {
  /** polje po kojem vlasnik prepoznaje stavku */
  name: string
  prefix?: string
  unnamed: string
  labels?: Labels
  /** polja koja nastaju sama iz drugih, pa se ne broje kao promjena */
  derived?: string[]
  /** polje s vezom unutar koje se stavke premještaju (rečenice istog početka) */
  group?: string
  /** stavku treba odabrati na stranici da joj se tekst vidi */
  pick?: boolean
  /** početni sadržaj za „+ Dodaj”, s praznim mjestima; `focus` je polje koje se prvo piše */
  template?: { focus: string; data: Record<string, unknown> }
}

export type PageConfig =
  | { key: string; label: string; route: RouteKey }
  /** svaki dokument s adresom (`slug`) je stranica */
  | { collection: string; route: RouteKey; prefix?: string }

/** Gdje se traže prazna mjesta, redom kojim stoje na stranici. `page` je `key` iz `pages`, `own` stranica dokumenta. */
export type BlankSource =
  | {
      doc: string
      page: string
      /** samo polja s ovim početkom puta */
      only?: string
      /** što treba odabrati na stranici da se tekst vidi */
      pick?: (first: (collection: string) => number | undefined) => string
    }
  | { collection: string; page: string }
  /** polje koje je prazno mjesto i bez zagrada, npr. fotografija ili telefon */
  | { empty: string; label: string; page: string }

/** Polje s ponuđenim izborima koje se bira pogledom; nazivi izbora su iz Payload sheme. */
export type ChoiceConfig = {
  title: string
  note?: string
  /** dobiva spremljenu vrijednost; `never` jer projekt smije tražiti uži tip od stringa */
  Preview: ComponentType<{ name: never }>
}

/** Upiti s obrasca; kolekcija je `inquiries` sa `status` i `createdAt`. */
export type InboxConfig = {
  /** prvo popunjeno polje je naslov u popisu */
  title: string[]
  untitled: string
  /** polje s e-mailom ili telefonom */
  contact: string
  summary?: string
  facts: { field: string; label: string }[]
}

export type CmsConfig = {
  pages: PageConfig[]
  globals: Record<string, GlobalConfig>
  /** redom kojim se objavljuju: prvo ono na što drugi pokazuju */
  collections: Record<string, CollectionConfig>
  blanks: BlankSource[]
  /** po nazivu polja */
  choices?: Record<string, ChoiceConfig>
  settings: SettingSection[]
  /** Payloadovi obrasci za rijetke poslove */
  forms: { href: string; label: string; hint: string }[]
  inbox?: InboxConfig
}

export const defineCms = (config: CmsConfig): CmsConfig => config
