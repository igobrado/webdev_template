import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ButtonLink } from '@/components/Button'
import { Picture } from '@/components/Picture'
import { isLocale } from '@/i18n/config'
import { homeSection, href } from '@/i18n/routes'
import { editable } from '@/lib/edit'
import { SERVICE_PARAM, storyAnchor } from '@/lib/preview'
import {
  getHome,
  getInterface,
  getServices,
  getSiteSettings,
  getStories,
  getStoriesPage,
  isPreview,
} from '@/lib/queries'
import { buildSentences, sentenceText } from '@/lib/sentences'
import { buildMetadata } from '@/lib/seo'
import { SITE_NAME } from '@/lib/site'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [texts, settings] = await Promise.all([getStoriesPage(locale), getSiteSettings(locale)])
  const siteName = settings.siteName || SITE_NAME
  return buildMetadata({
    locale,
    key: 'stories',
    siteName,
    title: texts.title || siteName,
    description: texts.intro || settings.seo?.description,
    image: settings.seo?.image,
  })
}

/** Riješeni slučajevi. Bez objavljenih priča stranica ne postoji (osim u pregledu iz admina). */
export default async function StoriesPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [stories, preview] = await Promise.all([getStories(locale), isPreview()])
  if (stories.length === 0 && !preview) notFound()

  const [texts, home, content, { nav }] = await Promise.all([
    getStoriesPage(locale),
    getHome(locale),
    getServices(locale),
    getInterface(locale),
  ])
  const sentences = new Map(buildSentences({ home, ...content }).map((s) => [s.key, s]))

  return (
    <>
      <section className="wrap grid gap-5 py-section">
        <h1 className="max-w-[14em] text-h1" {...editable('stories-page', 'title')}>
          {texts.title}
        </h1>
        {texts.intro && (
          <p
            className="max-w-prose text-lead whitespace-pre-line"
            {...editable('stories-page', 'intro', { lines: true })}
          >
            {texts.intro}
          </p>
        )}
      </section>

      <div className="bg-surface text-ink">
        <div className="wrap divide-y divide-line">
          {stories.map((story) => {
            const { service } = story
            const id = service && typeof service === 'object' ? service.id : service
            const same = sentences.get(String(id))
            const parts = [
              ['problem', texts.problemLabel, story.problem],
              ['work', texts.workLabel, story.work],
              ['result', texts.resultLabel, story.result],
            ]
            return (
              <article
                key={story.id}
                id={storyAnchor(story.id)}
                className="grid items-start gap-x-16 gap-y-8 py-section md:grid-cols-2"
              >
                <div>
                  <h2 className="text-h2" {...editable(`stories/${story.id}`, 'title')}>
                    {story.title}
                  </h2>
                  {story.place && (
                    <p className="mt-3 text-muted" {...editable(`stories/${story.id}`, 'place')}>
                      {story.place}
                    </p>
                  )}
                  {story.photo && (
                    <Picture
                      media={story.photo}
                      sizes="(max-width: 768px) 100vw, 610px"
                      aspect="3/2"
                      className="mt-7 rounded-photo"
                    />
                  )}
                </div>
                <div className="grid max-w-prose gap-6">
                  {parts.map(
                    ([field, label, value]) =>
                      value && (
                        <div key={field}>
                          <h3 className="text-h3" {...editable('stories-page', `${field}Label`)}>
                            {label}
                          </h3>
                          <p
                            className="mt-1 whitespace-pre-line"
                            {...editable(`stories/${story.id}`, `${field}`, { lines: true })}
                          >
                            {value}
                          </p>
                        </div>
                      ),
                  )}
                  {same && (
                    <p className="border-t border-line pt-5">
                      <span {...editable('stories-page', 'sameLead')}>{texts.sameLead}</span>{' '}
                      <a
                        href={`${href(locale, 'home')}?${SERVICE_PARAM}=${same.key}#vrh`}
                        className="font-semibold underline underline-offset-4"
                      >
                        {sentenceText(same)}
                      </a>
                    </p>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <section className="wrap grid justify-items-start gap-6 py-section">
        <h2 className="text-h2" {...editable('stories-page', 'closing')}>
          {texts.closing}
        </h2>
        <ButtonLink href={homeSection(locale, 'upit')}>
          <span {...editable('interface', 'nav.write')}>{nav?.write}</span>
        </ButtonLink>
      </section>
    </>
  )
}
