/** Podaci u uglatim zagradama ("[ADRESA]") koje vlasnik još nije upisao, bez ponavljanja. */
export function findMissing(value: unknown, found = new Set<string>()): Set<string> {
  if (typeof value === 'string') {
    for (const [match] of value.matchAll(/\[\p{Lu}[\p{Lu}\d -]+\]/gu)) found.add(match.slice(1, -1))
  } else if (value && typeof value === 'object') {
    for (const item of Object.values(value)) findMissing(item, found)
  }
  return found
}
