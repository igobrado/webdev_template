'use client'

import { useEffect, type ReactNode } from 'react'

import type { PreviewFieldMessage } from '@/lib/preview'

/** Pregledu uživo javlja koje se polje uređuje, da se sam pomakne do tog teksta. */
export function PreviewFollow({ children }: { children?: ReactNode }) {
  useEffect(() => {
    const report = ({ target }: Event) => {
      const frame = document.querySelector<HTMLIFrameElement>('#live-preview-iframe')
      if (!frame || !(target instanceof HTMLElement)) return
      const isInput = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
      if (isInput && !target.id.startsWith('field-')) return
      if (!isInput && !target.isContentEditable) return
      const message: PreviewFieldMessage = {
        type: 'cms-field',
        path: target.id.replace('field-', ''),
        // u uređivaču teksta to je odlomak u kojem je pokazivač
        value: isInput ? target.value : (getSelection()?.anchorNode?.textContent ?? ''),
      }
      frame.contentWindow?.postMessage(message, location.origin)
    }
    document.addEventListener('focusin', report)
    document.addEventListener('input', report)
    return () => {
      document.removeEventListener('focusin', report)
      document.removeEventListener('input', report)
    }
  }, [])

  return children
}
