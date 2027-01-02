import { NextResponse, type NextRequest } from 'next/server'

import { defaultLocale } from '@/i18n/config'
import { EDIT_HEADER, EDIT_PARAM } from '@/lib/edit'
import { PREVIEW_HEADER, PREVIEW_PARAM } from '@/lib/preview'
import { localeFromPath, resolvePublicPath } from '@/i18n/routes'

// Javni lokalizirani URL-ovi se prepisuju (rewrite) na interne rute pod /[locale].
// Javni put prosljeđuje se u headeru x-pathname (jezik u layoutu).
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const url = request.nextUrl.clone()

  // zadani jezik nema prefiks: /hr/o-nama → /o-nama
  const prefix = `/${defaultLocale}`
  if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
    url.pathname = pathname.slice(prefix.length).replace(/^\/+/, '/') || '/'
    return NextResponse.redirect(url, 308)
  }

  const headers = new Headers(request.headers)
  headers.set('x-pathname', pathname)
  // uvijek se postavlja ovdje, pa ga posjetitelj ne može poslati sam; prijavu provjerava lib/queries.ts
  headers.set(PREVIEW_HEADER, request.nextUrl.searchParams.get(PREVIEW_PARAM) === '1' ? '1' : '0')
  headers.set(EDIT_HEADER, request.nextUrl.searchParams.get(EDIT_PARAM) === '1' ? '1' : '0')

  // nepoznati putovi idu na putanju koju nijedna ruta ne pokriva, pa Next poslužuje global-not-found.tsx (404)
  url.pathname = resolvePublicPath(pathname)?.internalPath ?? `/${localeFromPath(pathname)}/_404`
  return NextResponse.rewrite(url, { request: { headers } })
}

export const config = {
  // ne dira /admin, /api, /_next i datoteke s ekstenzijom
  matcher: ['/((?!admin(?:/|$)|api/|_next/|.*\\..*).*)'],
}
