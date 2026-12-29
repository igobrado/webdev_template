import { headers } from 'next/headers'

import { NotFoundMessage } from '@/components/NotFoundMessage'
import { localeFromPath } from '@/i18n/routes'

export default async function NotFound() {
  return <NotFoundMessage locale={localeFromPath((await headers()).get('x-pathname') ?? '/')} />
}
