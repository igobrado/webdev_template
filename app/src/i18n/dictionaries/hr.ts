// Tekstovi sučelja koji nisu u CMS-u. Hrvatski određuje oblik; ostali jezici moraju imati iste ključeve.
export const hr = {
  skip: 'Preskoči na sadržaj',
  nav: { label: 'Glavni izbornik', contact: 'Kontakt' },
  language: { label: 'Jezik', hr: 'Hrvatski', en: 'English' },
  footer: { rights: 'Sva prava pridržana.' },
  notFound: {
    title: 'Stranica nije pronađena',
    text: 'Adresa je možda promijenjena ili stranica više ne postoji.',
    home: 'Na početnu',
  },
  contact: {
    title: 'Kontakt',
    intro: 'Pošaljite nam poruku i javit ćemo vam se e-mailom.',
    name: 'Ime i prezime',
    email: 'E-mail',
    message: 'Poruka',
    consent: 'Slažem se da se moji podaci koriste za odgovor na ovaj upit.',
    submit: 'Pošalji poruku',
    sending: 'Šaljem…',
    successTitle: 'Poruka je poslana',
    successText: 'Hvala na javljanju. Odgovorit ćemo na adresu koju ste upisali.',
    errors: {
      name: 'Upišite ime (najmanje 2 znaka).',
      email: 'Upišite ispravnu e-mail adresu, npr. ime@primjer.hr.',
      message: 'Upišite poruku (10 do 4000 znakova).',
      consent: 'Potvrdite suglasnost da bismo vam mogli odgovoriti.',
      fix: 'Provjerite označena polja.',
      tooFast: 'Poruka je poslana prebrzo. Pričekajte trenutak i pošaljite ponovno.',
      rateLimit: 'Previše poruka u kratkom vremenu. Pokušajte ponovno za sat vremena.',
      generic: 'Poruka nije spremljena. Pokušajte ponovno ili nam pišite e-mailom.',
    },
  },
}

export type Dictionary = typeof hr
