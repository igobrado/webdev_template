import { RichText } from '@payloadcms/richtext-lexical/react'

import { getDictionary } from '@/i18n'
import type { Locale } from '@/i18n/config'
import { href } from '@/i18n/routes'
import type { ContactCtaBlock, FeaturesBlock, Page, TextBlock } from '@/payload-types'
import { ButtonLink } from './Button'

const Text = ({ content }: TextBlock) =>
  content ? (
    <section className="wrap py-section">
      <RichText data={content} className="prose" />
    </section>
  ) : null

const Features = ({ heading, items }: FeaturesBlock) => (
  <section className="wrap grid gap-8 py-section">
    <h2 className="text-h2">{heading}</h2>
    <ul className="grid gap-x-10 gap-y-8 md:grid-cols-3">
      {items?.map((item) => (
        <li key={item.id} className="grid content-start gap-2">
          <h3 className="text-h3">{item.title}</h3>
          {item.text && <p className="text-muted">{item.text}</p>}
        </li>
      ))}
    </ul>
  </section>
)

const ContactCta = ({ heading, text, locale }: ContactCtaBlock & { locale: Locale }) => (
  <section className="bg-paper">
    <div className="wrap grid justify-items-start gap-5 py-section">
      <h2 className="text-h2">{heading}</h2>
      {text && <p className="max-w-prose text-lead">{text}</p>}
      <ButtonLink href={href(locale, 'contact')}>{getDictionary(locale).nav.contact}</ButtonLink>
    </div>
  </section>
)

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
