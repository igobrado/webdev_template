import Link from 'next/link'
import type { ComponentProps } from 'react'

const cls =
  'inline-flex min-h-11 items-center justify-center bg-accent px-5 py-2.5 text-body text-on-accent hover:bg-ink disabled:opacity-60'

export const Button = ({ className = '', ...props }: ComponentProps<'button'>) => (
  <button {...props} className={`${cls} cursor-pointer ${className}`} />
)

export const ButtonLink = ({ className = '', ...props }: ComponentProps<typeof Link>) => (
  <Link {...props} className={`${cls} ${className}`} />
)
