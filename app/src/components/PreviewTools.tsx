'use client'

import { useSearchParams } from 'next/navigation'

import { EDIT_PARAM } from '@/lib/edit'
import { PageEditing } from './PageEditing'
import { PreviewRefresh } from './PreviewRefresh'
import { PreviewTarget } from './PreviewTarget'

/** Samo za prijavljene: pregled pored forme ili pisanje izravno po stranici. */
export function PreviewTools() {
  if (useSearchParams().has(EDIT_PARAM)) return <PageEditing />
  return (
    <>
      <PreviewRefresh />
      <PreviewTarget />
    </>
  )
}
