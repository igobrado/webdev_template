/** Polje u Postavkama; `target` je dokument i put kao u lib/edit.ts. */
export type SettingField = {
  target: string
  label: string
  help?: string
  placeholder?: string
  lines?: boolean
  type?: 'email' | 'tel' | 'url'
  /** isti podatak na svim jezicima */
  shared?: boolean
}
export type SettingSection = {
  key: string
  title: string
  hint: string
  fields: SettingField[]
}

/** Tekstovi i podaci koji se na stranici ne vide ili se vide samo u posebnoj situaciji. */
export const SETTINGS: SettingSection[] = [
  {
    key: 'firma',
    title: 'Kontakt i firma',
    hint: 'Telefon, e-mail i podnožje',
    fields: [
      {
        target: 'site-settings:phone',
        label: 'Telefon',
        placeholder: '+385 91 234 5678',
        help: 'Kad ga upišete, na stranici se pojave gumbi za poziv.',
        type: 'tel',
        shared: true,
      },
      {
        target: 'site-settings:contactEmail',
        label: 'E-mail u podnožju',
        help: 'Ako je prazno, na stranici ga nema.',
        type: 'email',
        shared: true,
      },
      {
        target: 'site-settings:inquiryNotifyTo',
        label: 'Kome stižu novi upiti',
        help: 'Ne vidi se na stranici. Ako je prazno, koristi se adresa zadana na serveru.',
        type: 'email',
        shared: true,
      },
      {
        target: 'site-settings:footer',
        label: 'Podnožje',
        help: 'Puni naziv firme, adresa i OIB.',
      },
    ],
  },
  {
    key: 'google',
    title: 'Google',
    hint: 'Kako vas ljudi pronalaze',
    fields: [
      {
        target: 'site-settings:business.areas',
        label: 'Gdje radite',
        placeholder: 'Sisak, Petrinja, Kutina',
        help: 'Gradovi odvojeni zarezom. Prvi se dodaje u naslove usluga u Googleu.',
        shared: true,
      },
      {
        target: 'site-settings:seo.title',
        label: 'Naslov u Googleu',
        help: 'Do 60 znakova. Naslov početne stranice.',
      },
      {
        target: 'site-settings:seo.description',
        label: 'Opis u Googleu',
        help: 'Jedna do dvije rečenice, do 155 znakova.',
        lines: true,
      },
      { target: 'site-settings:business.street', label: 'Ulica i broj', shared: true },
      { target: 'site-settings:business.postalCode', label: 'Poštanski broj', shared: true },
      { target: 'site-settings:business.city', label: 'Mjesto', shared: true },
      {
        target: 'site-settings:business.profileUrl',
        label: 'Poveznica na Google profil',
        placeholder: 'https://',
        type: 'url',
        shared: true,
      },
    ],
  },
  {
    key: 'poruke',
    title: 'Poruke obrasca',
    hint: 'Što posjetitelj vidi nakon slanja',
    fields: [
      { target: 'home:inquiry.successTitle', label: 'Upit je poslan, naslov' },
      { target: 'home:inquiry.successText', label: 'Upit je poslan, tekst', lines: true },
      { target: 'home:inquiry.sending', label: 'Gumb dok se šalje' },
      { target: 'interface:errors.contact', label: 'Neispravan telefon ili e-mail' },
      { target: 'interface:errors.message', label: 'Nedostaje poruka' },
      { target: 'interface:errors.fix', label: 'Poruka iznad obrasca kad nešto nedostaje' },
      { target: 'interface:errors.tooFast', label: 'Prebrzo slanje' },
      { target: 'interface:errors.rateLimit', label: 'Previše upita' },
      { target: 'interface:errors.generic', label: 'Upit nije spremljen' },
      { target: 'interface:notFound.title', label: 'Nepostojeća stranica, naslov' },
      { target: 'interface:notFound.text', label: 'Nepostojeća stranica, tekst', lines: true },
      { target: 'interface:notFound.home', label: 'Nepostojeća stranica, gumb' },
    ],
  },
]

export const SETTING_TARGETS = new Set(
  SETTINGS.flatMap(({ fields }) => fields.map(({ target }) => target)),
)
