// Jednostavno ograničenje po ključu (IP, upit, adresa): in-memory, dovoljno za jedan container.
// Pamti se istek svakog pokušaja jer ključevi imaju različite prozore (sat, dan).
const hits = new Map<string, number[]>()

export function rateLimit(key: string, { limit = 5, windowMs = 60 * 60 * 1000 } = {}): boolean {
  const now = Date.now()
  const active = (hits.get(key) ?? []).filter((until) => until > now)
  const ok = active.length < limit
  if (ok) active.push(now + windowMs)
  hits.set(key, active)
  // povremeno čišćenje starih ključeva da mapa ne raste
  if (hits.size > 1000) {
    for (const [k, v] of hits) if (v.every((until) => until <= now)) hits.delete(k)
  }
  return ok
}
