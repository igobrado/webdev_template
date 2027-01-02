/* eslint-disable @next/next/no-img-element -- vektorski znak, nema što optimizirati */
'use client'

import Link from 'next/link'
import type { MouseEvent, ReactNode } from 'react'

import { inquiriesHref, settingsHref, siteHref } from '../links'

export type Tab = 'page' | 'inquiries' | 'settings'

const TABS: { tab: Tab; label: string; href: string }[] = [
  { tab: 'page', label: 'Stranica', href: siteHref },
  { tab: 'inquiries', label: 'Upiti', href: inquiriesHref },
  { tab: 'settings', label: 'Postavke', href: settingsHref },
]

type Props = {
  active?: Tab
  /** null kad korisnik upite ne smije vidjeti */
  newInquiries: number | null
  onTab?: (event: MouseEvent, tab: Tab, href: string) => void
  children?: ReactNode
}

/** Gornja traka svih ekrana: tri stavke umjesto Payloadovog izbornika. */
export function Bar({ active, newInquiries, onTab, children }: Props) {
  return (
    <header className="cms-bar">
      <img src="/znak.svg" alt="" className="cms-bar__logo" />
      <nav aria-label="Glavni izbornik" className="cms-tabs">
        {TABS.filter(({ tab }) => tab !== 'inquiries' || newInquiries !== null).map(
          ({ tab, label, href }) => (
            <Link
              key={tab}
              href={href}
              aria-current={tab === active ? 'page' : undefined}
              onClick={(event) => onTab?.(event, tab, href)}
            >
              {label}
              {tab === 'inquiries' && Boolean(newInquiries) && (
                <span className="cms-count">{newInquiries}</span>
              )}
            </Link>
          ),
        )}
      </nav>
      {children}
    </header>
  )
}
