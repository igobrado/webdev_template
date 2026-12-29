import type { LivePreviewConfig } from 'payload'

import { defaultLocale, isLocale } from '@/i18n/config'
import { href, type RouteKey } from '@/i18n/routes'

/** Parametar kojim admin traži skicu; `proxy.ts` ga prosljeđuje kao header, a vrijedi samo uz prijavu. */
export const PREVIEW_PARAM = 'preview'
export const PREVIEW_HEADER = 'x-preview'
/** Usluga koja je na početnoj odmah odabrana. */
export const SERVICE_PARAM = 'usluga'

/** Mjesto priče na stranici, da pregled otvori baš nju. */
export const storyAnchor = (id: number): string => `prica-${id}`

type Target = { key?: RouteKey; slug?: string; service?: number | string; section?: string }

/** Pregled uživo pored forme u adminu. */
export const livePreview = (
  target: (data: Record<string, unknown>) => Target = () => ({}),
): LivePreviewConfig => ({
  openByDefault: true,
  url: ({ data, locale }) => {
    const { key = 'home', slug, service, section } = target(data)
    const code = isLocale(locale?.code) ? locale.code : defaultLocale
    const params = new URLSearchParams({ [PREVIEW_PARAM]: '1' })
    if (service) params.set(SERVICE_PARAM, String(service))
    return `${href(code, key, { slug })}?${params}${section ? `#${section}` : ''}`
  },
})

/** Admin → pregled: polje u kojem je pokazivač i njegov trenutačni tekst. */
export type PreviewFieldMessage = { type: 'cms-field'; path: string; value: string }

/** Događaj unutar pregleda, za dijelove stranice koji ovise o odabranoj rečenici. */
export const PREVIEW_FIELD_EVENT = 'cms-field'

/** Pregled → admin: posjetitelj pregleda kliknuo je tekst odgovora. */
export type EditAnswerMessage = { type: 'cms-edit-answer'; key: string; field?: string }

/** Admin → pregled: prikaži ovu rečenicu. */
export type PickSentenceMessage = { type: 'cms-pick'; key: string }

/** Isti zahtjev za uređivanje, ali s popisa u samom adminu. */
export const EDIT_ANSWER_EVENT = 'cms-edit-answer'
