import type { NamedTab, TextareaField, TextField } from 'payload'

import { requiredInDefaultLocale } from './validators'

type Options = {
  /** gdje se tekst vidi ili kako ga napisati, rečenicom koju razumije vlasnik */
  help?: string
  /** prazno polje smije ostati (na stranici se tada ništa ne prikazuje) */
  optional?: boolean
  placeholder?: string
  /** pola širine, za kratke tekstove koji idu u paru */
  half?: boolean
}

const common = (name: string, label: string, { help, optional, placeholder, half }: Options) => ({
  name,
  label,
  localized: true as const,
  ...(!optional && { validate: requiredInDefaultLocale }),
  admin: { description: help, placeholder, ...(half && { width: '50%' }) },
})

/** Kratak tekst sa stranice, na oba jezika. */
export const text = (name: string, label: string, options: Options = {}): TextField =>
  ({ ...common(name, label, options), type: 'text' }) as TextField

/** Dulji tekst sa stranice, na oba jezika. */
export const longText = (name: string, label: string, options: Options = {}): TextareaField =>
  ({ ...common(name, label, options), type: 'textarea' }) as TextareaField

/** Kartica u formi; jedna kartica je jedan dio stranice. */
export const section = (
  name: string,
  label: string,
  description: string,
  fields: NamedTab['fields'],
): NamedTab => ({ name, label, description, fields })
