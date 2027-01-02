import { defineCms } from '@/cms/config'
import { collectionHref, globalHref } from '@/cms/links'
import { Drawing } from '@/components/home/Drawing'
import { servicesHref, storiesHref, testimonialsHref } from '@/components/admin/links'
import { DEFAULT_DRAWING } from '@/lib/drawings'

const answerLabels = {
  ending: 'rečenica',
  title: 'naziv',
  explain: 'objašnjenje',
  prepare: 'što klijent pripremi',
  work: 'što radite',
  done: 'što dobije na kraju',
}

/** Što se na ovoj stranici uređuje i kako se to vlasniku zove; opis mogućnosti je u `cms/config.ts`. */
export const cms = defineCms({
  pages: [
    { key: 'home', label: 'Početna', route: 'home' },
    { key: 'stories', label: 'Priče s terena', route: 'stories' },
    { collection: 'pages', route: 'page' },
    { collection: 'services', route: 'service', prefix: 'Usluga: ' },
  ],

  globals: {
    home: {
      label: 'Početna',
      sections: {
        hero: 'Prvi ekran',
        answer: 'Odgovor, naslovi',
        other: 'Nešto drugo',
        services: 'Popis usluga',
        person: 'Tko dolazi',
        testimonials: 'Iskustva',
        inquiry: 'Obrazac za upit',
      },
    },
    'stories-page': { label: 'Priče s terena, naslovi' },
    interface: {
      label: 'Početna',
      sections: {
        nav: 'Izbornik',
        errors: 'Greške u obrascu',
        notFound: 'Nepostojeća stranica',
      },
    },
    'site-settings': {
      label: 'Podaci o firmi',
      sections: { business: 'Lokacija', seo: 'Google i dijeljenje' },
    },
  },

  collections: {
    subjects: {
      name: 'label',
      prefix: 'Izbor: ',
      unnamed: 'Izbor',
      labels: { label: 'gumb', word: 'riječ u rečenici' },
    },
    services: {
      name: 'title',
      unnamed: 'Rečenica bez naziva',
      derived: ['button'],
      group: 'subject',
      pick: true,
      labels: {
        ...answerLabels,
        pageTitle: 'naslov stranice',
        more: 'dodatni tekst',
        photo: 'fotografija',
        subject: 'što posjetitelj ima',
        drawing: 'skica',
      },
      template: {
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
    },
    testimonials: {
      name: 'author',
      prefix: 'Iskustvo: ',
      unnamed: 'Iskustvo klijenta',
      labels: { quote: 'izjava', author: 'ime', detail: 'posao i mjesto' },
      template: {
        focus: 'quote',
        data: {
          quote: '[IZJAVA KLIJENTA]',
          author: '[IME KLIJENTA]',
          detail: '[POSAO I MJESTO]',
        },
      },
    },
    stories: {
      name: 'title',
      prefix: 'Priča: ',
      unnamed: 'Priča bez naslova',
      labels: {
        title: 'naslov',
        place: 'mjesto i godina',
        problem: 'problem',
        work: 'što ste napravili',
        result: 'završetak',
        photo: 'fotografija',
        service: 'ista situacija na početnoj',
      },
      template: {
        focus: 'title',
        data: {
          title: '[NASLOV PRIČE]',
          place: '[MJESTO], [GODINA]',
          problem: '[ŠTO JE BIO PROBLEM]',
          work: '[ŠTO STE NAPRAVILI]',
          result: '[KAKO JE ZAVRŠILO]',
        },
      },
    },
    pages: {
      name: 'title',
      unnamed: 'Stranica bez naslova',
      labels: {
        title: 'naslov',
        intro: 'uvod',
        layout: 'tekst',
        showInNav: 'prikaz u izborniku',
        showInFooter: 'prikaz u podnožju',
      },
    },
  },

  blanks: [
    { doc: 'home', only: 'hero', page: 'home' },
    { doc: 'home', only: 'answer', page: 'home' },
    { collection: 'services', page: 'home' },
    { doc: 'home', only: 'other', page: 'home', pick: (first) => `drugo-${first('subjects')}` },
    { doc: 'home', only: 'services', page: 'home' },
    { empty: 'home:person.photo', label: 'Vaša fotografija', page: 'home' },
    { doc: 'home', only: 'person', page: 'home' },
    { doc: 'home', only: 'testimonials', page: 'home' },
    { collection: 'testimonials', page: 'home' },
    { doc: 'home', only: 'inquiry', page: 'home' },
    { doc: 'interface', page: 'home' },
    { doc: 'stories-page', page: 'stories' },
    { collection: 'stories', page: 'stories' },
    { collection: 'pages', page: 'own' },
    { doc: 'site-settings', page: 'home' },
    { empty: 'site-settings:phone', label: 'Telefon', page: 'postavke' },
    { empty: 'site-settings:business.areas', label: 'Gdje radite', page: 'postavke' },
  ],

  choices: {
    drawing: {
      title: 'Skica uz rečenicu',
      note: 'Svjetlija ploha je ono na što se posao odnosi.',
      Preview: Drawing,
    },
  },

  settings: [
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
        },
        {
          target: 'site-settings:contactEmail',
          label: 'E-mail u podnožju',
          help: 'Ako je prazno, na stranici ga nema.',
          type: 'email',
        },
        {
          target: 'site-settings:inquiryNotifyTo',
          label: 'Kome stižu novi upiti',
          help: 'Ne vidi se na stranici. Ako je prazno, koristi se adresa zadana na serveru.',
          type: 'email',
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
        { target: 'site-settings:business.street', label: 'Ulica i broj' },
        { target: 'site-settings:business.postalCode', label: 'Poštanski broj' },
        { target: 'site-settings:business.city', label: 'Mjesto' },
        {
          target: 'site-settings:business.profileUrl',
          label: 'Poveznica na Google profil',
          placeholder: 'https://',
          type: 'url',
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
  ],

  forms: [
    {
      href: servicesHref,
      label: 'Pitanja i odgovori',
      hint: 'Novi izbor uz „Što imate?”, premještanje rečenice i adresa usluge',
    },
    {
      href: globalHref('home'),
      label: 'Početna',
      hint: 'Svi tekstovi, i oni koji se rijetko vide',
    },
    { href: storiesHref, label: 'Priče s terena', hint: 'Veza priče s rečenicom na početnoj' },
    { href: testimonialsHref, label: 'Iskustva klijenata', hint: 'Popis svih izjava' },
    {
      href: collectionHref('pages'),
      label: 'Tekstualne stranice',
      hint: 'Nova stranica, odlomci, poveznice i mjesto u izborniku',
    },
    {
      href: collectionHref('media'),
      label: 'Slike',
      hint: 'Sve učitane fotografije i njihovi opisi',
    },
    {
      href: globalHref('interface'),
      label: 'Izbornik i poruke',
      hint: 'Kratki tekstovi svih stranica',
    },
    {
      href: globalHref('site-settings'),
      label: 'Podaci o firmi',
      hint: 'Sva polja, i slika za dijeljenje',
    },
  ],

  inbox: {
    title: ['sentence', 'message', 'contact'],
    untitled: 'Upit bez odabrane rečenice',
    contact: 'contact',
    summary: 'place',
    facts: [
      { field: 'contact', label: 'Kontakt' },
      { field: 'place', label: 'Mjesto ili čestica' },
      { field: 'message', label: 'Poruka' },
    ],
  },
})
