import { getDictionary } from '@/i18n'
import type { Locale } from '@/i18n/config'
import { href } from '@/i18n/routes'
import { ButtonLink } from './Button'

export function NotFoundMessage({ locale }: { locale: Locale }) {
  const { title, text, home } = getDictionary(locale).notFound
  return (
    <section className="wrap grid justify-items-start gap-5 py-section">
      <h1 className="text-h1">{title}</h1>
      <p className="text-lead text-muted">{text}</p>
      <ButtonLink href={href(locale, 'home')}>{home}</ButtonLink>
    </section>
  )
}
