'use client'

import { usePathname } from 'next/navigation'

import { resolvePath, type ResolvedRoute } from './routes'

/**
 * Stranica na kojoj smo, i nakon prelaska klikom: root layout se tada ne renderira ponovno, pa header ne smije
 * ovisiti o propovima iz layouta. Na serveru je put interni (nakon rewritea), u pregledniku javni; oba daju isto.
 */
export const useCurrentRoute = (): ResolvedRoute | null => resolvePath(usePathname())
