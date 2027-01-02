import type { ReactNode } from 'react'

export const inputCls =
  'min-h-14 w-full rounded-control border-[1.5px] border-field bg-surface px-4 py-3 text-body text-ink aria-[invalid=true]:border-2 aria-[invalid=true]:border-error-line'

/** ARIA atributi kontrole; poruka greške ima id `err-{name}`. */
export const fieldAria = (name: string, error?: string) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `err-${name}` : undefined,
})

type Props = {
  id: string
  name: string
  label: string
  error?: string
  /** kontrola s `id` i `fieldAria(name, error)` */
  children: ReactNode
}

export function Field({ id, name, label, error, children }: Props) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <span id={`err-${name}`} className="text-note font-semibold text-error">
          {error}
        </span>
      )}
    </div>
  )
}
