import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { cms } from '@/cms.config'
import { readSchema } from '../schema'
import { countNewInquiries } from './inquiries'
import { siteHref } from '../links'
import { PageEditor } from './PageEditor'

/** Ekran Stranica i Postavke. Vlastite ekrane Payload ne štiti sam, pa se prijava provjerava ovdje. */
export async function PageEditView({ initPageResult, searchParams }: AdminViewServerProps) {
  const { req } = initPageResult
  if (!req.user) redirect(`/admin/login?redirect=${encodeURIComponent(siteHref)}`)

  const { stranica, dio } = searchParams ?? {}
  return (
    <PageEditor
      // poveznica s drugog ekrana na drugi dio otvara ga ispočetka
      key={String(dio)}
      schema={readSchema(req.payload, [
        ...Object.keys(cms.globals),
        ...Object.keys(cms.collections),
      ])}
      initialPage={typeof stranica === 'string' ? stranica : ''}
      initialTab={dio === 'postavke' ? 'settings' : 'page'}
      newInquiries={await countNewInquiries(req.payload, req.user)}
    />
  )
}
