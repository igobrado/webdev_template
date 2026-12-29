import type { Access, CollectionConfig } from 'payload'
import { ValidationError } from 'payload'

import { isOwner, isOwnerUser } from '@/access'

// Vlasnik vidi i mijenja sve korisnike, ostali samo sebe. Bez ovoga Payload svakom prijavljenom dopušta sve, pa bi
// urednik vlasniku promijenio lozinku i preuzeo njegov račun.
const ownerOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  return isOwnerUser(user) ? true : { id: { equals: user.id } }
}

// Vlasnik briše druge, nikad sebe: uvijek ostaje barem jedan vlasnik.
const ownerExceptSelf: Access = ({ req: { user } }) =>
  user && isOwnerUser(user) ? { id: { not_equals: user.id } } : false

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: { hr: 'Korisnik', en: 'User' },
    plural: { hr: 'Korisnici', en: 'Users' },
  },
  admin: { useAsTitle: 'email', group: { hr: 'Postavke', en: 'Settings' } },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    cookies: { secure: Boolean(process.env.SITE_URL?.startsWith('https://')), sameSite: 'Lax' },
  },
  access: {
    read: ownerOrSelf,
    create: isOwner, // prvi korisnik na praznoj bazi ide kroz first-register, koji zaobilazi pristup
    update: ownerOrSelf,
    delete: ownerExceptSelf,
    unlock: isOwner,
  },
  fields: [
    { name: 'name', type: 'text', label: { hr: 'Ime', en: 'Name' } },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      label: { hr: 'Uloga', en: 'Role' },
      admin: {
        position: 'sidebar',
        description: {
          hr: 'Vlasnik jedini vidi upite i upravlja korisnicima.',
          en: 'Only the owner sees enquiries and manages users.',
        },
      },
      options: [
        { label: { hr: 'Vlasnik', en: 'Owner' }, value: 'owner' },
        { label: { hr: 'Urednik', en: 'Editor' }, value: 'editor' },
      ],
      access: {
        create: ({ req: { user } }) => !user || isOwnerUser(user),
        update: ({ req: { user } }) => isOwnerUser(user),
      },
    },
  ],
  hooks: {
    beforeChange: [
      // prvi korisnik je uvijek vlasnik: inače ulogu nitko ne bi mogao dodijeliti
      async ({ data, operation, req }) => {
        if (operation !== 'create' || data.role === 'owner') return data
        const { totalDocs } = await req.payload.count({ collection: 'users', req })
        return totalDocs === 0 ? { ...data, role: 'owner' } : data
      },
      // zadnji vlasnik ne smije ostati bez uloge
      async ({ data, originalDoc, operation, req }) => {
        const demoted =
          operation === 'update' &&
          originalDoc?.role === 'owner' &&
          data.role !== undefined &&
          data.role !== 'owner'
        if (!demoted) return data
        const { totalDocs } = await req.payload.count({
          collection: 'users',
          where: { role: { equals: 'owner' }, id: { not_equals: originalDoc.id } },
          req,
        })
        if (totalDocs === 0) {
          throw new ValidationError({
            errors: [
              {
                path: 'role',
                message: 'Mora postojati barem jedan vlasnik / At least one owner is required',
              },
            ],
          })
        }
        return data
      },
    ],
  },
}
