export const locales = ['hr', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'hr'

export const isLocale = (value: string | undefined): value is Locale =>
  locales.includes(value as Locale)

// Payload koristi iste kodove za jezike sadržaja.
export const htmlLang: Record<Locale, string> = { hr: 'hr', en: 'en' }
export const ogLocale: Record<Locale, string> = { hr: 'hr_HR', en: 'en_GB' }
