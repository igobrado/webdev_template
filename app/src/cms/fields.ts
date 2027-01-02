import type { CheckboxField } from 'payload'

/**
 * Brisanje koje čeka objavu: na ekranu za uređivanje stavka odmah nestane, a posjetitelj je vidi dok vlasnik ne
 * objavi. Objava tada dokument stvarno obriše (admin/page-drafts.ts), pa objavljeni dokument ovo nikad nema.
 */
export const removedField: CheckboxField = {
  name: 'removed',
  type: 'checkbox',
  defaultValue: false,
  label: 'Obrisano',
  admin: { hidden: true },
}

export const isKept = (doc: { removed?: boolean | null }): boolean => !doc.removed

/** Izmjene se same spremaju kao skica i vide u pregledu, a na stranicu idu tek gumbom "Objavi". */
export const autosavedDrafts = {
  drafts: { autosave: { interval: 300 } },
}
