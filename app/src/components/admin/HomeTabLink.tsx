'use client'

import { usePreferences } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'

type Props = { tab: number; className?: string; children: ReactNode }

/** Otvara Početnu stranicu odmah na zadanoj kartici; Payload otvorenu karticu pamti u postavkama korisnika. */
export function HomeTabLink({ tab, className, children }: Props) {
  const router = useRouter()
  const { setPreference } = usePreferences()
  const href = '/admin/globals/home'
  return (
    <a
      href={href}
      className={className}
      onClick={async (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return
        event.preventDefault()
        await setPreference('global-home', { fields: { '_index-0': { tabIndex: tab } } }, true)
        router.push(href)
      }}
    >
      {children}
    </a>
  )
}
