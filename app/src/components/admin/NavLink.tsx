'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Props = { href: string; label: string; count?: number }

export function NavLink({ href, label, count }: Props) {
  const pathname = usePathname()
  const active = href === '/admin' ? pathname === href : pathname.startsWith(href)
  return (
    <Link href={href} className="gi-nav__link" aria-current={active ? 'page' : undefined}>
      {label}
      {count ? <span className="gi-count">{count}</span> : null}
    </Link>
  )
}
