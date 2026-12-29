import type { TextFieldServerProps } from 'payload'

import { defaultLocale, isLocale } from '@/i18n/config'
import { SentenceInput } from './SentenceInput'

/** Priprema podatke za rečenicu: prvu riječ s početne i sve što posjetitelj može imati. */
export async function SentenceField({ path, req }: TextFieldServerProps) {
  const locale = isLocale(req.locale ?? undefined) ? (req.locale as 'hr' | 'en') : defaultLocale
  const access = { user: req.user, overrideAccess: false, depth: 0, locale } as const
  const [home, subjects] = await Promise.all([
    req.payload.findGlobal({ slug: 'home', draft: true, ...access }),
    req.payload.find({ collection: 'subjects', pagination: false, sort: '_order', ...access }),
  ])
  return (
    <SentenceInput
      path={path}
      locale={locale}
      start={home.hero?.start ?? ''}
      subjects={subjects.docs.map(({ id, word }) => ({ id, word: word ?? '' }))}
    />
  )
}
