import Link from 'next/link'
import type { ComponentProps } from 'react'

const base =
  'inline-flex min-h-14 cursor-pointer items-center justify-center rounded-control px-7 text-center text-lead font-semibold transition-[background-color,color,transform] active:scale-[0.98] disabled:cursor-default disabled:opacity-60'

const tones = {
  /** na tamnoj podlozi stranice */
  accent: 'bg-accent text-ink hover:bg-accent-hover',
  /** na fluorescentnom pojasu */
  ink: 'bg-ink text-accent hover:bg-ink-hover',
}

type Tone = { tone?: keyof typeof tones }

export const Button = ({
  className = '',
  tone = 'accent',
  ...props
}: ComponentProps<'button'> & Tone) => (
  <button {...props} className={`${base} ${tones[tone]} ${className}`} />
)

export const ButtonLink = ({
  className = '',
  tone = 'accent',
  ...props
}: ComponentProps<typeof Link> & Tone) => (
  <Link {...props} className={`${base} ${tones[tone]} ${className}`} />
)
