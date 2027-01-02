'use client'

import { useSearchParams } from 'next/navigation'

import { PageEditing } from '@/cms/page/PageEditing'
import { EDIT_PARAM } from '@/cms/protocol'
import { editShapes } from '@/lib/edit'
import { PreviewRefresh } from './PreviewRefresh'
import { PreviewTarget } from './PreviewTarget'

/** Samo za prijavljene: pregled pored forme ili pisanje izravno po stranici. */
export function PreviewTools() {
  if (useSearchParams().has(EDIT_PARAM)) return <PageEditing shapes={editShapes} />
  return (
    <>
      <PreviewRefresh />
      <PreviewTarget />
    </>
  )
}
