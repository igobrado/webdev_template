import type { CollectionSlug, TextField } from 'payload'

import { defaultLocale, isLocale } from '@/i18n/config'
import { isReservedSlug } from '@/i18n/routes'
import { slugify } from '@/lib/slugify'

/** Lokalizirani slug: ako je prazan, nastaje iz `title` istog jezika; jedinstven je po jeziku. */
export function slugField(collection: CollectionSlug): TextField {
  return {
    name: 'slug',
    type: 'text',
    label: { hr: 'Slug (dio URL-a)', en: 'Slug (URL part)' },
    localized: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: {
        hr: 'Ostavite prazno i popunit će se iz naslova.',
        en: 'Leave empty and it will be filled in from the title.',
      },
    },
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          if (typeof value === 'string' && value.trim()) return slugify(value)
          return typeof data?.title === 'string' && data.title ? slugify(data.title) : value
        },
      ],
    },
    validate: async (value, { req, id }) => {
      const locale = isLocale(req.locale ?? undefined) ? req.locale : defaultLocale
      if (typeof value !== 'string' || !value) {
        // prijevod može ostati prazan: čitanje pada na zadani jezik
        return locale === defaultLocale ? 'Slug je obavezan / Slug is required' : true
      }
      if (isReservedSlug(value)) return 'Ovaj slug je rezerviran / This slug is reserved'
      const { totalDocs } = await req.payload.find({
        collection,
        where: { slug: { equals: value }, ...(id ? { id: { not_equals: id } } : {}) },
        locale: locale as 'hr' | 'en',
        limit: 1,
        depth: 0,
        overrideAccess: true,
        req,
      })
      return totalDocs > 0
        ? 'Ovaj slug već postoji u ovom jeziku / This slug already exists in this language'
        : true
    },
  }
}
