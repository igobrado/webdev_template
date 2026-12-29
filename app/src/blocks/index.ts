import type { Block, BlocksField } from 'payload'

import { requiredInDefaultLocale } from '@/fields/validators'

// Novi blok: definicija ovdje, komponenta u components/Blocks.tsx, zatim `make types` i migracija.

export const TextBlock: Block = {
  slug: 'text',
  interfaceName: 'TextBlock',
  labels: { singular: { hr: 'Tekst', en: 'Text' }, plural: { hr: 'Tekstovi', en: 'Texts' } },
  fields: [
    {
      name: 'content',
      type: 'richText',
      localized: true,
      label: { hr: 'Sadržaj', en: 'Content' },
    },
  ],
}

export const FeaturesBlock: Block = {
  slug: 'features',
  interfaceName: 'FeaturesBlock',
  labels: { singular: { hr: 'Stavke', en: 'Features' }, plural: { hr: 'Stavke', en: 'Features' } },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      validate: requiredInDefaultLocale,
      label: { hr: 'Naslov', en: 'Heading' },
    },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      label: { hr: 'Stavke', en: 'Items' },
      fields: [
        {
          name: 'title',
          type: 'text',
          localized: true,
          validate: requiredInDefaultLocale,
          label: { hr: 'Naslov', en: 'Title' },
        },
        { name: 'text', type: 'textarea', localized: true, label: { hr: 'Tekst', en: 'Text' } },
      ],
    },
  ],
}

export const ContactBlock: Block = {
  slug: 'contactCta',
  interfaceName: 'ContactCtaBlock',
  labels: {
    singular: { hr: 'Poziv na kontakt', en: 'Contact call to action' },
    plural: { hr: 'Pozivi na kontakt', en: 'Contact calls to action' },
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      validate: requiredInDefaultLocale,
      label: { hr: 'Naslov', en: 'Heading' },
    },
    { name: 'text', type: 'textarea', localized: true, label: { hr: 'Tekst', en: 'Text' } },
  ],
}

/** Isti skup blokova na početnoj i na stranicama. */
export const layoutBlocks: BlocksField = {
  name: 'layout',
  type: 'blocks',
  label: { hr: 'Sadržaj', en: 'Content' },
  blocks: [TextBlock, FeaturesBlock, ContactBlock],
}
