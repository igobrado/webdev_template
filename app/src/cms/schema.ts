import type { FlattenedField, Payload } from 'payload'

import { defaultLocale } from '@/i18n/config'

/** Ono što ekran za uređivanje mora znati o polju; putovi su kao u `data-edit`. */
export type FieldInfo = {
  /** `rows` su blokovi i nizovi: mijenjaju se samo cijeli, jer API ne zna promijeniti jedan redak */
  kind: 'text' | 'rows' | 'upload' | 'relation' | 'choice'
  localized?: boolean
  label?: string
  relationTo?: string
  options?: Record<string, string>
}
/** slug globala ili kolekcije → put polja → polje */
export type Schema = Record<string, Record<string, FieldInfo>>

/** Naziv iz sheme je tekst ili objekt po jeziku admina; sučelje CMS-a je na zadanom jeziku. */
const textLabel = (label: unknown): string | undefined => {
  const text =
    typeof label === 'object' && label !== null
      ? (label as Record<string, unknown>)[defaultLocale]
      : label
  return typeof text === 'string' ? text : undefined
}

function describe(field: FlattenedField): FieldInfo {
  const common = {
    ...('localized' in field && field.localized && { localized: true }),
    label: 'label' in field ? textLabel(field.label) : undefined,
  }
  switch (field.type) {
    case 'array':
    case 'blocks':
      return { kind: 'rows', ...common }
    case 'upload':
      return { kind: 'upload', ...common }
    case 'relationship':
      return {
        kind: 'relation',
        relationTo: typeof field.relationTo === 'string' ? field.relationTo : undefined,
        ...common,
      }
    case 'select':
    case 'radio':
      return {
        kind: 'choice',
        options: Object.fromEntries(
          field.options.map((option) =>
            typeof option === 'string'
              ? [option, option]
              : [option.value, textLabel(option.label) ?? option.value],
          ),
        ),
        ...common,
      }
    default:
      return { kind: 'text', ...common }
  }
}

function collect(fields: FlattenedField[], prefix = ''): Record<string, FieldInfo> {
  return Object.assign(
    {},
    ...fields.map((field) => {
      const path = prefix + field.name
      const isGroup = field.type === 'group' || field.type === 'tab'
      return isGroup ? collect(field.flattenedFields, `${path}.`) : { [path]: describe(field) }
    }),
  )
}

/** Sažetak Payload sheme za preglednik, samo za dokumente iz `cms.config.ts`. */
export function readSchema({ config }: Payload, slugs: string[]): Schema {
  const known = [...config.globals, ...config.collections]
  return Object.fromEntries(
    slugs.map((slug) => {
      const entity = known.find((item) => item.slug === slug)
      if (!entity) throw new Error(`cms.config.ts: u Payload konfiguraciji nema „${slug}”`)
      return [slug, collect(entity.flattenedFields)]
    }),
  )
}
