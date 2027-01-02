'use client'

import Link from 'next/link'
import { useEffect, useState, type MouseEvent } from 'react'

import { useAuth } from '@payloadcms/ui'
import { usersHref } from './links'
import { api } from './page-drafts'

type User = { id: number; name?: string | null; email: string; role: 'owner' | 'editor' }

const ROLES = {
  owner: 'Vlasnik, uređuje stranicu i vidi upite',
  editor: 'Urednik, uređuje stranicu, a upite ne vidi',
}

export function UsersPanel({ onLeave }: { onLeave: (event: MouseEvent, href: string) => void }) {
  const { user } = useAuth<User>()
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    let isOpen = true
    api<{ docs: User[] }>('users', { limit: '0', sort: 'createdAt' })
      .then(({ docs }) => isOpen && setUsers(docs))
      // vlastiti račun poznat je i bez popisa
      .catch(() => {})
    return () => {
      isOpen = false
    }
  }, [])

  const link = (href: string, label: string) => (
    <Link href={href} className="gi-action" onClick={(event) => onLeave(event, href)}>
      {label}
    </Link>
  )

  return (
    <>
      <ul className="gi-rows">
        {users.map(({ id, name, email, role }) => (
          <li key={id}>
            <Link
              href={`${usersHref}/${id}`}
              onClick={(event) => onLeave(event, `${usersHref}/${id}`)}
            >
              <strong>
                {name || email}
                {id === user?.id && ' (vi)'}
              </strong>
              <span>{ROLES[role]}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="gi-panes__actions">
        {user?.role === 'owner' && link(`${usersHref}/create`, '+ Dodaj korisnika')}
        {link('/admin/logout', 'Odjava')}
      </p>
    </>
  )
}
