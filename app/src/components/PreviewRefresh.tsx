'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'
import { useSyncExternalStore } from 'react'

const noSubscription = () => () => {}

/** U pregledu uživo ponovno učita stranicu čim admin spremi skicu. */
export function PreviewRefresh() {
  const router = useRouter()
  const origin = useSyncExternalStore(
    noSubscription,
    () => window.location.origin,
    () => null,
  )
  return origin && <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={origin} />
}
