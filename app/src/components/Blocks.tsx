import {
  RichText,
  type JSXConvertersFunction,
  type JSXConverters,
} from '@payloadcms/richtext-lexical/react'

import type { Locale } from '@/i18n/config'
import { homeSection } from '@/i18n/routes'
import { editable } from '@/cms/protocol'
import { getInterface } from '@/lib/queries'
import type { ContactCtaBlock, FeaturesBlock, Page, TextBlock } from '@/payload-types'
import { ButtonLink } from './Button'

/** Oznaka za pisanje jednog teksta u bloku (lib/edit.ts). */
type Edit = (path: string, lines?: boolean) => object

type TextNode = { type: string; format?: unknown }

/** Na stranici se piše samo odlomak bez poveznica i isticanja; ostalo se mijenja u obrascu. */
const isPlain = (children: TextNode[] | undefined): boolean =>
  Boolean(children?.length) &&
  children!.every(({ type, format }) => type === 'linebreak' || (type === 'text' && !format))

const converters =
  (edit: Edit): JSXConvertersFunction =>
  ({ defaultConverters }) => {
    const mark = (node: unknown, parent: unknown) => {
      const { children } = node as { children?: TextNode[] }
      const { type, children: siblings } = parent as { type?: string; children?: unknown[] }
      const index = siblings?.indexOf(node) ?? -1
      return type === 'root' && index >= 0 && isPlain(children)
        ? edit(`content.${index}`, true)
        : undefined
    }
    return {
      ...defaultConverters,
      paragraph: ({ node, nodesToJSX, parent }) => (
        <p {...mark(node, parent)}>
          {node.children?.length ? nodesToJSX({ nodes: node.children }) : <br />}
        </p>
      ),
      heading: ({ node, nodesToJSX, parent }) => {
        const Tag = node.tag
        return <Tag {...mark(node, parent)}>{nodesToJSX({ nodes: node.children })}</Tag>
      },
    } satisfies JSXConverters as JSXConverters
  }

const Text = ({ content, edit }: TextBlock & { edit: Edit }) =>
  content ? (
    <section className="bg-surface text-ink">
      <div className="wrap py-section">
        <RichText data={content} className="prose" converters={converters(edit)} />
      </div>
    </section>
  ) : null

const Features = ({ heading, items, edit }: FeaturesBlock & { edit: Edit }) => (
  <section className="bg-surface text-ink">
    <div className="wrap grid gap-9 py-section">
      <h2 className="text-h2" {...edit('heading')}>
        {heading}
      </h2>
      <ul className="grid gap-x-14 gap-y-8 md:grid-cols-3">
        {items?.map((item, i) => (
          <li key={item.id} className="grid content-start gap-2 border-t border-line pt-4">
            <h3 className="text-h3" {...edit(`items.${i}.title`)}>
              {item.title}
            </h3>
            {item.text && (
              <p className="text-muted" {...edit(`items.${i}.text`, true)}>
                {item.text}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  </section>
)

type ContactProps = ContactCtaBlock & { locale: Locale; edit: Edit }

const ContactCta = async ({ heading, text, locale, edit }: ContactProps) => {
  const { nav } = await getInterface(locale)
  return (
    <section className="wrap grid justify-items-start gap-5 py-section">
      <h2 className="text-h2" {...edit('heading')}>
        {heading}
      </h2>
      {text && (
        <p className="max-w-prose text-lead" {...edit('text', true)}>
          {text}
        </p>
      )}
      <ButtonLink href={homeSection(locale, 'upit')}>{nav?.write}</ButtonLink>
    </section>
  )
}

type Props = {
  /** dokument kojem sadržaj pripada, npr. `pages/2` */
  doc: string
  layout: Page['layout']
  locale: Locale
}

/** Prikaz polja `layout` (blocks/index.ts). */
export function Blocks({ doc, layout, locale }: Props) {
  return layout?.map((block, i) => {
    const edit: Edit = (path, lines) => editable(doc, `layout.${i}.${path}`, { lines })
    switch (block.blockType) {
      case 'text':
        return <Text key={block.id} {...block} edit={edit} />
      case 'features':
        return <Features key={block.id} {...block} edit={edit} />
      case 'contactCta':
        return <ContactCta key={block.id} {...block} locale={locale} edit={edit} />
    }
  })
}
