import type { ReactNode } from 'react'

export const inputCls =
  'w-full border border-field bg-page px-3 py-2.5 text-body text-ink aria-[invalid=true]:border-error'

/** ARIA atributi kontrole; poruka greške ima id `err-{name}`. */
export const fieldAria = (name: string, error?: string) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `err-${name}` : undefined,
})

export function FieldError({ name, error }: { name: string; error?: string }) {
  if (!error) return null
  return (
    <span id={`err-${name}`} className="text-note text-error">
      {error}
    </span>
  )
}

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
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-small">
        {label}
      </label>
      {children}
      <FieldError name={name} error={error} />
    </div>
  )
}
