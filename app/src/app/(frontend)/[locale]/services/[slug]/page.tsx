import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ButtonLink } from '@/components/Button'
import { JsonLd } from '@/components/JsonLd'
import { Picture, relativeUrl } from '@/components/Picture'
import { defaultLocale, isLocale } from '@/i18n/config'
import { href } from '@/i18n/routes'
import { businessData, places } from '@/lib/business'
import { PhotoEditor } from '@/cms/page/EditControls'
import { editable } from '@/cms/protocol'
import { SERVICE_PARAM, storyAnchor } from '@/lib/preview'
import {
  getHome,
  getInterface,
  getPhoto,
  getServiceLinks,
  getServices,
  getSiteSettings,
  getStories,
  getStoriesPage,
  isEditing,
} from '@/lib/queries'
import { buildSentences, sentenceText } from '@/lib/sentences'
import { buildMetadata } from '@/lib/seo'
import { absoluteUrl, SITE_NAME } from '@/lib/site'

type Props = { params: Promise<{ locale: string; slug: string }> }

const load = async ({ params }: Props) => {
  const { locale, slug } = await params
  if (!isLocale(locale)) return null
  const [links, content] = await Promise.all([getServiceLinks(), getServices(locale)])
  const link = links.find((l) => l.slug[locale] === decodeURIComponent(slug))
  const service = content.services.find((s) => s.id === link?.id)
  if (!link || !service) return null
  const photo = typeof service.photo === 'number' ? await getPhoto(service.photo) : null
  return { locale, link, service, content, photo }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const data = await load(props)
  if (!data) {
    const { locale } = await props.params
    const { notFound: texts } = await getInterface(isLocale(locale) ? locale : defaultLocale)
    return { title: texts?.title }
  }
  const { locale, link, service, photo } = data
  const settings = await getSiteSettings(locale)
  const title = service.pageTitle || service.title || ''
  const [place] = places(settings)
  return buildMetadata({
    locale,
    key: 'service',
    siteName: settings.siteName || SITE_NAME,
    params: { hr: { slug: link.slug.hr }, en: { slug: link.slug.en } },
    title: place && !title.includes(place) ? `${title}, ${place}` : title,
    description: service.explain,
    image: photo ?? settings.seo?.image,
  })
}

/** Usluga na vlastitoj adresi, da se može pronaći tražilicom. Tekst je isti odgovor kao na početnoj. */
export default async function ServicePage(props: Props) {
  const data = await load(props)
  if (!data) notFound()
  const { locale, link, service, content, photo } = data
  const [home, settings, allStories, storiesPage, editing] = await Promise.all([
    getHome(locale),
    getSiteSettings(locale),
    getStories(locale),
    getStoriesPage(locale),
    isEditing(),
  ])
  const sentence = buildSentences({ home, ...content }).find((s) => s.key === String(service.id))
  const stories = allStories.filter(({ service: ref }) => {
    return (ref && typeof ref === 'object' ? ref.id : ref) === service.id
  })
  const title = service.pageTitle || service.title
  const edit = (field: string, lines = false) =>
    editable(`services/${service.id}`, field, { lines })
  const steps = [
    ['prepare', home.answer?.prepareLabel, service.prepare],
    ['work', home.answer?.workLabel, service.work],
    ['done', home.answer?.doneLabel, service.done],
  ]

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: title,
          serviceType: service.title,
          description: service.explain,
          ...(photo?.url && { image: absoluteUrl(relativeUrl(photo.url)) }),
          url: absoluteUrl(href(locale, 'service', { slug: link.slug[locale] })),
          provider: businessData(settings),
        }}
      />
      <section className="wrap grid gap-5 py-section">
        <h1 className="max-w-[14em] text-h1" {...edit('pageTitle')}>
          {title}
        </h1>
        {sentence && <p className="text-lead font-semibold">{sentenceText(sentence)}</p>}
        <p className="max-w-prose text-lead" {...edit('explain', true)}>
          {service.explain}
        </p>
      </section>

      <div className="bg-surface text-ink">
        <div className="wrap grid gap-x-16 gap-y-9 py-section md:grid-cols-2">
          <div>
            <h2 className="text-h2" {...edit('title')}>
              {service.title}
            </h2>
            {(photo || editing) && (
              <PhotoEditor
                on={editing}
                target={`services/${service.id}:photo`}
                hint="Nije obavezna. Najbolje vodoravna."
                isEmpty={!photo}
                className="mt-7"
              >
                <Picture
                  media={photo}
                  sizes="(max-width: 768px) 100vw, 610px"
                  aspect="3/2"
                  className="rounded-photo"
                />
              </PhotoEditor>
            )}
          </div>
          <div className="grid max-w-prose gap-6">
            {steps.map(([key, label, value]) => (
              <div key={key}>
                <h3 className="text-h3" {...editable('home', `answer.${key}Label`)}>
                  {label}
                </h3>
                <p className="mt-1 whitespace-pre-line" {...edit(key ?? '', true)}>
                  {value}
                </p>
              </div>
            ))}
            {(service.more || editing) && (
              <p className="whitespace-pre-line" {...edit('more', true)}>
                {service.more}
              </p>
            )}
          </div>
        </div>
        {stories.length > 0 && (
          <div className="wrap pb-section">
            <h2 className="mb-7 text-h2" {...editable('stories-page', 'title')}>
              {storiesPage.title}
            </h2>
            <ul>
              {stories.map((story) => (
                <li key={story.id} className="border-t border-line py-4">
                  <a
                    href={`${href(locale, 'stories')}#${storyAnchor(story.id)}`}
                    className="text-h3 font-semibold underline-offset-4 hover:underline"
                  >
                    {story.title}
                  </a>
                  {story.place && <p className="text-muted">{story.place}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <section className="wrap py-section">
        <ButtonLink href={`${href(locale, 'home')}?${SERVICE_PARAM}=${service.id}#upit`}>
          <span {...editable('home', 'answer.cta')}>{home.answer?.cta}</span>
        </ButtonLink>
      </section>
    </>
  )
}
