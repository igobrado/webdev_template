'use client'

import { useDocumentDrawer, useDocumentInfo, useEditDepth } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import type { PickMessage } from '@/cms/protocol'
import { EDIT_ANSWER_EVENT, type EditAnswerMessage } from '@/lib/preview'

type Target = { id: number; field?: string }

/** Polje se pojavi tek kad se ladica učita. */
function focusField(selector: string, tries = 25) {
  const field = document.querySelector<HTMLElement>(selector)
  if (field) field.focus()
  else if (tries > 0) setTimeout(() => focusField(selector, tries - 1), 200)
}

function AnswerDrawer({ id, field }: Target) {
  const [Drawer, , { openDrawer }] = useDocumentDrawer({ collectionSlug: 'services', id })
  useEffect(() => {
    openDrawer()
    focusField(`.doc-drawer #field-${field ?? 'title'}`)
    // samo pri otvaranju; svaki novi zahtjev montira novu ladicu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <Drawer />
}

/** Otvara odgovor za uređivanje preko trenutačnog ekrana: klikom u pregledu ili na popisu. */
export function AnswerEditor() {
  const [target, setTarget] = useState<(Target & { request: number }) | null>(null)
  const { id: currentId, collectionSlug, globalSlug } = useDocumentInfo()
  const nested = useEditDepth() > 1

  useEffect(() => {
    // dokument u ladici ima vlastiti AnswerEditor; sluša samo glavni ekran
    if (nested) return

    const edit = ({ key, field }: Omit<EditAnswerMessage, 'type'>) => {
      const message: PickMessage = { type: 'cms-pick', key }
      document
        .querySelector<HTMLIFrameElement>('#live-preview-iframe')
        ?.contentWindow?.postMessage(message, location.origin)

      const id = Number(key)
      if (!id) {
        // "Nešto drugo" je kartica Početne
        if (globalSlug !== 'home') return
        const tabs = document.querySelectorAll<HTMLElement>('.tabs-field__tab-button')
        ;[...tabs].find((tab) => tab.textContent?.includes('Nešto drugo'))?.click()
        focusField(`#field-other__${field ?? 'title'}`)
      } else if (collectionSlug === 'services' && String(currentId) === key) {
        focusField(`#field-${field ?? 'title'}`)
      } else {
        setTarget((previous) => ({ id, field, request: (previous?.request ?? 0) + 1 }))
      }
    }
    const onMessage = ({ origin, data }: MessageEvent<EditAnswerMessage>) => {
      if (origin === location.origin && data?.type === 'cms-edit-answer') edit(data)
    }
    const onEvent = (event: Event) => edit((event as CustomEvent).detail)

    addEventListener('message', onMessage)
    addEventListener(EDIT_ANSWER_EVENT, onEvent)
    return () => {
      removeEventListener('message', onMessage)
      removeEventListener(EDIT_ANSWER_EVENT, onEvent)
    }
  }, [nested, currentId, collectionSlug, globalSlug])

  return target && <AnswerDrawer key={target.request} id={target.id} field={target.field} />
}
