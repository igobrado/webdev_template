// Pri startu produkcijskog servera odmah inicijaliziraj Payload (veza na bazu, migracije), a ne tek pri
// prvom zahtjevu: container je "spreman" tek kad je baza dostupna, pa deploy ne šalje prvi zahtjev u hladan app.
export async function register() {
  if (
    process.env.NEXT_RUNTIME === 'nodejs' &&
    process.env.NODE_ENV === 'production' &&
    process.env.NEXT_PHASE !== 'phase-production-build'
  ) {
    const { getPayloadClient } = await import('./lib/payload')
    await getPayloadClient()
  }
}
