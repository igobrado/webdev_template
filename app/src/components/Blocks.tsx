import { RichText } from '@payloadcms/richtext-lexical/react'

import type { Locale } from '@/i18n/config'
import { homeSection } from '@/i18n/routes'
import { getInterface } from '@/lib/queries'
import type { ContactCtaBlock, FeaturesBlock, Page, TextBlock } from '@/payload-types'
import { ButtonLink } from './Button'

const Text = ({ content }: TextBlock) =>
  content ? (
    <section className="bg-surface text-ink">
      <div className="wrap py-section">
        <RichText data={content} className="prose" />
      </div>
    </section>
  ) : null

const Features = ({ heading, items }: FeaturesBlock) => (
  <section className="bg-surface text-ink">
    <div className="wrap grid gap-9 py-section">
      <h2 className="text-h2">{heading}</h2>
      <ul className="grid gap-x-14 gap-y-8 md:grid-cols-3">
        {items?.map((item) => (
          <li key={item.id} className="grid content-start gap-2 border-t border-line pt-4">
            <h3 className="text-h3">{item.title}</h3>
            {item.text && <p className="text-muted">{item.text}</p>}
          </li>
        ))}
      </ul>
    </div>
  </section>
)

const ContactCta = async ({ heading, text, locale }: ContactCtaBlock & { locale: Locale }) => {
  const { nav } = await getInterface(locale)
  return (
    <section className="wrap grid justify-items-start gap-5 py-section">
      <h2 className="text-h2">{heading}</h2>
      {text && <p className="max-w-prose text-lead">{text}</p>}
      <ButtonLink href={homeSection(locale, 'upit')}>{nav?.write}</ButtonLink>
    </section>
  )
}

/** Prikaz polja `layout` (blocks/index.ts). */
export function Blocks({ layout, locale }: { layout: Page['layout']; locale: Locale }) {
  return layout?.map((block) => {
    switch (block.blockType) {
      case 'text':
        return <Text key={block.id} {...block} />
      case 'features':
        return <Features key={block.id} {...block} />
      case 'contactCta':
        return <ContactCta key={block.id} {...block} locale={locale} />
    }
  })
}
