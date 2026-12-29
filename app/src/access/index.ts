import type { Access } from 'payload'

export const anyone: Access = () => true

export const authenticated: Access = ({ req: { user } }) => Boolean(user)

/** Javnost vidi samo objavljene dokumente, prijavljeni korisnici i skice. */
export const authenticatedOrPublished: Access = ({ req: { user } }) =>
  user ? true : { _status: { equals: 'published' } }

export const isOwnerUser = (user: unknown): boolean =>
  (user as { role?: string | null } | null | undefined)?.role === 'owner'

/** Samo vlasnik: osobni podaci (upiti) i upravljanje korisnicima. */
export const isOwner: Access = ({ req: { user } }) => isOwnerUser(user)
