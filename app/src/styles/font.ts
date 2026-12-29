import { Archivo } from 'next/font/google'

// Next font preuzme pri buildu i poslužuje ga s naše domene; koriste ga stranica i admin.
export const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-archivo',
})
