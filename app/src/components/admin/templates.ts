import { DEFAULT_DRAWING } from '@/lib/drawings'

/** Nova stavka počinje praznim mjestima, da se odmah vidi što u nju ide. `focus` je polje koje se prvo piše. */
export const TEMPLATES = {
  services: {
    focus: 'ending',
    data: {
      ending: ' i [ŠTO TREBA RIJEŠITI]',
      title: '[NAZIV USLUGE]',
      explain: '[OBJAŠNJENJE]',
      prepare: '[ŠTO KLIJENT PRIPREMI]',
      work: '[ŠTO VI RADITE]',
      done: '[ŠTO KLIJENT DOBIJE]',
      drawing: DEFAULT_DRAWING,
    },
  },
  testimonials: {
    focus: 'quote',
    data: {
      quote: '[IZJAVA KLIJENTA]',
      author: '[IME KLIJENTA]',
      detail: '[POSAO I MJESTO]',
    },
  },
  stories: {
    focus: 'title',
    data: {
      title: '[NASLOV PRIČE]',
      place: '[MJESTO], [GODINA]',
      problem: '[ŠTO JE BIO PROBLEM]',
      work: '[ŠTO STE NAPRAVILI]',
      result: '[KAKO JE ZAVRŠILO]',
    },
  },
}

export type Template = keyof typeof TEMPLATES

export const isTemplate = (name: string): name is Template => name in TEMPLATES
