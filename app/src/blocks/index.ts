import type { Block, BlocksField } from 'payload'

import { requiredInDefaultLocale } from '@/fields/validators'

// Novi blok: definicija ovdje, komponenta u components/Blocks.tsx, zatim `make types` i migracija.

export const TextBlock: Block = {
  slug: 'text',
  interfaceName: 'TextBlock',
  labels: { singular: 'Tekst', plural: 'Tekstovi' },
  fields: [
    {
      name: 'content',
      type: 'richText',
      localized: true,
      label: 'Sadržaj',
    },
  ],
}

export const FeaturesBlock: Block = {
  slug: 'features',
  interfaceName: 'FeaturesBlock',
  labels: { singular: 'Stavke', plural: 'Stavke' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      validate: requiredInDefaultLocale,
      label: 'Naslov',
    },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      label: 'Stavke',
      fields: [
        {
          name: 'title',
          type: 'text',
          localized: true,
          validate: requiredInDefaultLocale,
          label: 'Naslov',
        },
        { name: 'text', type: 'textarea', localized: true, label: 'Tekst' },
      ],
    },
  ],
}

export const ContactBlock: Block = {
  slug: 'contactCta',
  interfaceName: 'ContactCtaBlock',
  labels: {
    singular: 'Poziv na kontakt',
    plural: 'Pozivi na kontakt',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      validate: requiredInDefaultLocale,
      label: 'Naslov',
    },
    { name: 'text', type: 'textarea', localized: true, label: 'Tekst' },
  ],
}

/** Isti skup blokova na početnoj i na stranicama. */
export const layoutBlocks: BlocksField = {
  name: 'layout',
  type: 'blocks',
  label: 'Sadržaj',
  blocks: [TextBlock, FeaturesBlock, ContactBlock],
}
