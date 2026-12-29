import path from 'path'
import type { CollectionConfig } from 'payload'
import sharp from 'sharp'

import { anyone, authenticated } from '@/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/lib/revalidate'

const webp = { format: 'webp' as const, options: { quality: 80 } }

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: { hr: 'Slika', en: 'Image' },
    plural: { hr: 'Slike', en: 'Images' },
  },
  admin: {
    useAsTitle: 'alt',
    group: { hr: 'Sadržaj', en: 'Content' },
    defaultColumns: ['filename', 'alt', 'updatedAt'],
  },
  defaultSort: '-createdAt',
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
      label: { hr: 'Opis slike (alt)', en: 'Alt text' },
      admin: {
        description: {
          hr: 'Što je na slici, u jednoj rečenici. Za čitače ekrana i tražilice; ukrasna slika ostaje prazna.',
          en: 'What the image shows, in one sentence. Leave empty for decorative images.',
        },
      },
    },
    { name: 'blurDataURL', type: 'text', admin: { hidden: true } },
  ],
  hooks: {
    beforeChange: [
      // mali zamućeni WebP kao placeholder dok se prava slika učitava
      async ({ data, req }) => {
        if (!req.file?.data) return data
        const buffer = await sharp(req.file.data)
          .rotate()
          .resize(16)
          .webp({ quality: 40 })
          .toBuffer()
        return { ...data, blurDataURL: `data:image/webp;base64,${buffer.toString('base64')}` }
      },
    ],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  upload: {
    // u standalone buildu import.meta.url pokazuje u .next/, pa je putanja relativna na radni direktorij (/app)
    staticDir: path.resolve(process.cwd(), 'media'),
    // bez SVG-a: može nositi skripte, a poslužuje se s iste domene kao admin
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumb',
    imageSizes: [
      { name: 'thumb', width: 480, withoutEnlargement: true, formatOptions: webp },
      { name: 'card', width: 960, withoutEnlargement: true, formatOptions: webp },
      { name: 'large', width: 1600, withoutEnlargement: true, formatOptions: webp },
      { name: 'xl', width: 2400, withoutEnlargement: true, formatOptions: webp },
      { name: 'og', width: 1200, height: 630, fit: 'cover', formatOptions: webp },
    ],
  },
}
