import type { Locale } from '@/i18n/config'
import { href } from '@/i18n/routes'
import { getInterface } from '@/lib/queries'
import { ButtonLink } from './Button'

export async function NotFoundMessage({ locale }: { locale: Locale }) {
  const { notFound } = await getInterface(locale)
  return (
    <section className="wrap grid justify-items-start gap-5 py-section">
      <h1 className="text-h1">{notFound?.title}</h1>
      <p className="text-lead">{notFound?.text}</p>
      <ButtonLink href={href(locale, 'home')}>{notFound?.home}</ButtonLink>
    </section>
  )
}
