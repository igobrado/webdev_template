/** Kako se situacija veže na početak rečenice; vrijednost je tekst koji se sprema ispred nje. */
export const JOINERS = {
  hr: [
    { value: ', a ', label: ', a' },
    { value: ' i ', label: 'i' },
    { value: ', ali ', label: ', ali' },
  ],
  en: [
    { value: ', but ', label: ', but' },
    { value: ' and ', label: 'and' },
  ],
}

const PATTERN = /^\s*(,?)\s*(a|i|ali|but|and)\s+/i

/** ", a ne znam gdje mu je međa" → veznik ", a " i situacija "ne znam gdje mu je međa". */
export function splitEnding(ending: string | null | undefined): {
  joiner: string
  situation: string
} {
  const text = ending ?? ''
  const match = PATTERN.exec(text)
  if (!match) return { joiner: '', situation: text.trimStart() }
  return {
    joiner: `${match[1]} ${match[2].toLowerCase()} `,
    situation: text.slice(match[0].length),
  }
}

/** Tekst gumba je sama situacija s velikim početnim slovom, pa se ne upisuje dvaput. */
export const buttonFromEnding = (ending: string | null | undefined): string => {
  const situation = splitEnding(ending).situation.trim().replace(/\.$/, '')
  return situation.charAt(0).toUpperCase() + situation.slice(1)
}
