import { en } from './dictionaries/en'
import { hr } from './dictionaries/hr'
import type { Dictionary } from './dictionaries/hr'
import type { Locale } from './config'

const dictionaries: Record<Locale, Dictionary> = { hr, en }

export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale]
export type { Dictionary }
