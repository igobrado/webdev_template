import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks } from '@/components/Blocks'
import { defaultLocale, isLocale } from '@/i18n/config'
import { editable } from '@/cms/protocol'
import { getInterface, getPage, getPageLinks, getSiteSettings, isEditing } from '@/lib/queries'
import { buildMetadata } from '@/lib/seo'
import { SITE_NAME } from '@/lib/site'

type Props = { params: Promise<{ locale: string; slug: string }> }

const load = async ({ params }: Props) => {
  const { locale, slug } = await params
  if (!isLocale(locale)) return null
  const page = await getPage(locale, decodeURIComponent(slug))
  return page && { locale, page }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const data = await load(props)
  if (!data) {
    const { locale } = await props.params
    const { notFound: texts } = await getInterface(isLocale(locale) ? locale : defaultLocale)
    return { title: texts?.title }
  }
  const { locale, page } = data
  const [links, settings] = await Promise.all([getPageLinks(), getSiteSettings(locale)])
  const slugs = links.find((l) => l.slug[locale] === page.slug)?.slug
  const siteName = settings.siteName || SITE_NAME
  const own = { slug: page.slug ?? '' }
  return buildMetadata({
    locale,
    key: 'page',
    siteName,
    params: slugs ? { hr: { slug: slugs.hr }, en: { slug: slugs.en } } : { hr: own, en: own },
    title: page.meta?.title || page.title || siteName,
    description: page.meta?.description || page.intro || settings.seo?.description,
    image: page.meta?.image ?? settings.seo?.image,
  })
}

export default async function ContentPage(props: Props) {
  const data = await load(props)
  if (!data) notFound()
  const { locale, page } = data
  const editing = await isEditing()
  const doc = `pages/${page.id}`

  return (
    <>
      <section className="wrap grid gap-5 py-section">
        <h1 className="text-h1" {...editable(doc, 'title')}>
          {page.title}
        </h1>
        {(page.intro || editing) && (
          <p className="max-w-prose text-lead" {...editable(doc, 'intro', { lines: true })}>
            {page.intro}
          </p>
        )}
      </section>
      <Blocks doc={doc} layout={page.layout} locale={locale} />
    </>
  )
}
