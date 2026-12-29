import type { ReactNode } from 'react'

import { archivo } from '@/styles/font'

/** Isti font kao na stranici; Payload ga čita iz varijable --font-body. */
export const Font = ({ children }: { children?: ReactNode }) => (
  <>
    <style>{`:root { --font-body: ${archivo.style.fontFamily}, sans-serif; }`}</style>
    {children}
  </>
)
