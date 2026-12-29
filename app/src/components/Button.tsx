import Link from 'next/link'
import type { ComponentProps } from 'react'

const base =
  'inline-flex min-h-14 cursor-pointer items-center justify-center rounded-pill px-7 text-center text-lead font-semibold transition-colors disabled:cursor-default disabled:opacity-60'

const tones = {
  /** na žutoj i bijeloj podlozi */
  ink: 'bg-ink text-on-ink hover:bg-surface hover:text-ink',
  /** na crnoj podlozi */
  page: 'bg-page text-ink hover:bg-surface',
}

type Tone = { tone?: keyof typeof tones }

export const Button = ({
  className = '',
  tone = 'ink',
  ...props
}: ComponentProps<'button'> & Tone) => (
  <button {...props} className={`${base} ${tones[tone]} ${className}`} />
)

export const ButtonLink = ({
  className = '',
  tone = 'ink',
  ...props
}: ComponentProps<typeof Link> & Tone) => (
  <Link {...props} className={`${base} ${tones[tone]} ${className}`} />
)
