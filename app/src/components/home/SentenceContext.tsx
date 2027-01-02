'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

import type { PickMessage } from '@/cms/protocol'
import { PREVIEW_FIELD_EVENT } from '@/lib/preview'
import type { Sentence } from '@/lib/sentences'

type Value = {
  sentences: Sentence[]
  current: Sentence
  /** posjetitelj je sam odabrao; do tada je prikazan primjer */
  picked: boolean
  pick: (key: string) => void
}

const Context = createContext<Value | null>(null)

type Props = {
  sentences: Sentence[]
  /** rečenica iz adrese (?usluga=…) */
  initialKey?: string
  children: ReactNode
}

/** Odabrana rečenica; dijele je prvi ekran, odgovor, popis usluga i obrazac. */
export function SentenceProvider({ sentences, initialKey, children }: Props) {
  const [key, setKey] = useState(initialKey)
  const chosen = sentences.find((s) => s.key === key)

  // pregled uživo: tekst "nakon odabira" ili "Nešto drugo" vidi se tek kad je takva rečenica odabrana
  useEffect(() => {
    const follow = (event: Event) => {
      const path = String((event as CustomEvent).detail)
      const isAfter = /^(hero|inquiry)__.*After$/.test(path)
      if (path.startsWith('other__')) setKey(sentences.find((s) => s.isOther)?.key)
      else if (isAfter) setKey((key) => key ?? sentences[0]?.key)
      else if (/^(hero|inquiry)__.*Before$/.test(path)) setKey(undefined)
    }
    const pick = ({ origin, data }: MessageEvent<PickMessage>) => {
      if (origin === location.origin && data?.type === 'cms-pick') setKey(data.key)
    }
    addEventListener(PREVIEW_FIELD_EVENT, follow)
    addEventListener('message', pick)
    return () => {
      removeEventListener(PREVIEW_FIELD_EVENT, follow)
      removeEventListener('message', pick)
    }
  }, [sentences])

  return (
    <Context
      value={{
        sentences,
        current: chosen ?? sentences[0],
        picked: Boolean(chosen),
        pick: setKey,
      }}
    >
      {children}
    </Context>
  )
}

export function useSentence(): Value {
  const value = useContext(Context)
  if (!value) throw new Error('useSentence se koristi samo unutar SentenceProvidera')
  return value
}
