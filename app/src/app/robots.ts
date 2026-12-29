import type { MetadataRoute } from 'next'

import { absoluteUrl, siteUrl } from '@/lib/site'

// Čita SITE_URL pri zahtjevu (ne pri buildu).
export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  // razvojne i probne adrese se ne indeksiraju
  if (siteUrl().includes('localhost')) return { rules: { userAgent: '*', disallow: '/' } }
  // slike iz CMS-a su pod /api/media/file; dulje pravilo ima prednost pred zabranom za /api
  return {
    rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api'] },
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
