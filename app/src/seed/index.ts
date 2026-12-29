import config from '@payload-config'
import { getPayload } from 'payload'

import { seedContent } from './content'

// Početni sadržaj i korisnici za razvoj i e2e testove. Idempotentno: postojeće se ne dira.
const payload = await getPayload({ config })

async function seedUser(prefix: string, name: string, role: 'owner' | 'editor') {
  const email = process.env[`${prefix}_EMAIL`]
  const password = process.env[`${prefix}_PASSWORD`]
  if (!email || !password) return
  const { totalDocs } = await payload.count({
    collection: 'users',
    where: { email: { equals: email } },
  })
  if (totalDocs > 0) return
  await payload.create({ collection: 'users', data: { email, password, name, role } })
  console.log(`Stvoren korisnik (${role}): ${email}`)
}

await seedUser('SEED_ADMIN', 'Vlasnik', 'owner')
await seedUser('SEED_EDITOR', 'Urednik', 'editor')
await seedContent(payload)
console.log('Seed gotov.')
process.exit(0)
