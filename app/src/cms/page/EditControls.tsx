'use client'

import type { ReactNode } from 'react'

import type { EditAct, PageMessage } from '../protocol'

// Alati koji se crtaju samo na ekranu Stranica u adminu. Ništa ne spremaju: javljaju ekranu oko okvira što je traženo.
const act = (name: EditAct, target: string) => {
  const message: PageMessage = { type: 'edit-act', act: name, target }
  parent.postMessage(message, location.origin)
}

// mišem i tipkovnicom se pojave uz stavku, a na dodir stoje ispod nje
const onHover =
  'md:pointer-events-none md:opacity-0 md:transition-opacity md:group-hover/item:pointer-events-auto md:group-hover/item:opacity-100 md:group-focus-within/item:pointer-events-auto md:group-focus-within/item:opacity-100'
const tool =
  'min-h-11 min-w-11 cursor-pointer rounded-word px-2.5 text-note font-semibold transition-colors hover:bg-line disabled:cursor-default disabled:bg-transparent disabled:opacity-35 md:min-h-9.5 md:min-w-9.5 md:hover:bg-chip'

type ItemProps = {
  /** dokument, npr. `services/3` */
  doc: string
  /** za čitače ekrana */
  name: string
  isFirst: boolean
  isLast: boolean
}

export function ItemTools({ doc, name, isFirst, isLast }: ItemProps) {
  return (
    <div
      className={`-ml-2.5 flex gap-0.5 pt-1 md:absolute md:top-2.5 md:right-0 md:ml-0 md:rounded-control md:bg-ink md:p-0.75 md:text-surface ${onHover}`}
    >
      <button
        type="button"
        aria-label={`Pomakni gore: ${name}`}
        disabled={isFirst}
        onClick={() => act('up', doc)}
        className={tool}
      >
        ↑
      </button>
      <button
        type="button"
        aria-label={`Pomakni dolje: ${name}`}
        disabled={isLast}
        onClick={() => act('down', doc)}
        className={tool}
      >
        ↓
      </button>
      <button
        type="button"
        aria-label={`Obriši: ${name}`}
        onClick={() => act('remove', doc)}
        className={tool}
      >
        Obriši
      </button>
    </div>
  )
}

/** `to` je kolekcija, a uz `group` i skupina kojoj pripada: `services/2`. */
export function AddItem({ to, children }: { to: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => act('add', to)}
      className="mt-3 min-h-12 cursor-pointer rounded-control border-[1.5px] border-dashed border-current px-4.5 py-2 text-note font-semibold opacity-80 transition-opacity hover:opacity-100 [.flex-wrap>&]:mt-0"
    >
      + {children}
    </button>
  )
}

const overlay =
  'absolute top-3 right-3 min-h-11 cursor-pointer rounded-control bg-surface px-4 text-note font-semibold text-ink md:opacity-0 md:transition-opacity md:group-hover/photo:opacity-100 md:focus-visible:opacity-100'

type PhotoProps = {
  on?: boolean
  /** dokument i polje, npr. `home:person.photo` */
  target: string
  hint: string
  isEmpty: boolean
  className?: string
  children: ReactNode
}

export function PhotoEditor({ on, target, hint, isEmpty, className = '', children }: PhotoProps) {
  if (!on) return <div className={isEmpty ? '' : className}>{children}</div>
  if (isEmpty) {
    return (
      <button
        type="button"
        data-photo={target}
        onClick={() => act('photo', target)}
        className={`grid min-h-33 w-full cursor-pointer place-content-center justify-items-center gap-1 rounded-photo border-2 border-dashed border-field p-5 text-center font-semibold transition-colors hover:bg-line ${className}`}
      >
        + Dodaj fotografiju
        <span className="max-w-[18em] text-note font-normal text-muted">{hint}</span>
      </button>
    )
  }
  return (
    <div className={`group/photo relative ${className}`}>
      {children}
      <button
        type="button"
        data-photo={target}
        onClick={() => act('photo', target)}
        className={overlay}
      >
        Zamijeni ili ukloni
      </button>
    </div>
  )
}

type ChoiceProps = {
  /** dokument i polje, npr. `services/3:drawing`; polje mora biti u `choices` */
  target: string
  label: string
  children: ReactNode
}

export function ChoiceEditor({ target, label, children }: ChoiceProps) {
  return (
    <div className="group/photo relative">
      {children}
      <button type="button" onClick={() => act('choose', target)} className={overlay}>
        {label}
      </button>
    </div>
  )
}
