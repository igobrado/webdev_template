// Početni tekstovi stranice (HR + EN). Upisuju se samo u praznu bazu; dalje ih vlasnik uređuje u adminu.
// Podaci u uglatim zagradama nisu poznati; admin ih na početnoj ploči ispisuje kao "treba upisati".
import type { Locale } from '@/i18n/config'
import type { DrawingKey } from '@/lib/drawings'

type Both<T> = Record<Locale, T>

export type AnswerText = {
  button: string
  ending: string
  title: string
  explain: string
  prepare: string
  work: string
  done: string
}

const answer = (
  button: string,
  ending: string,
  title: string,
  explain: string,
  prepare: string,
  work: string,
  done: string,
): AnswerText => ({ button, ending, title, explain, prepare, work, done })

export const home = {
  hr: {
    hero: {
      intro: 'Geodetski ured, [PODRUČJE RADA].',
      hintBefore: 'Ljudi nas zovu ovako:',
      hintAfter: 'Vaša rečenica:',
      start: 'Imam',
      subjectLabel: 'Što imate?',
      situationLabel: 'U čemu je stvar?',
      drawingNote: 'Skica je primjer, brojevi su izmišljeni',
    },
    answer: {
      lead: 'Treba vam',
      prepareLabel: 'Vi pripremite',
      workLabel: 'Mi napravimo',
      doneLabel: 'Na kraju',
      cta: 'Pošaljite nam ovu rečenicu',
    },
    other: answer(
      'Nešto drugo',
      ' i trebam savjet',
      'Razgovor s geodetom',
      'Ne morate znati što vam treba. Opišite situaciju svojim riječima ili nazovite, a mi ćemo reći koji je prvi korak.',
      'Sve što imate: papir, fotografiju ili samo adresu.',
      'Pogledamo što je upisano i javimo vam se.',
      'Znate što vam treba i što ne treba.',
    ),
    services: { heading: 'Zovu nas i zbog ovoga' },
    person: {
      heading: 'Na teren dolazi [IME I PREZIME]',
      text: '[ZVANJE], ovlaštenje [BROJ OVLAŠTENJA]. Radimo na području [PODRUČJE RADA].',
      story:
        'Geodezijom se bavim [BROJ GODINA] godina. Najčešće me zovu zbog [NAJČEŠĆI POSLOVI].\n\nPrije posla pogledam što je upisano i kažem što vam treba, a što ne. [NEŠTO O VAMA]',
    },
    testimonials: { heading: 'A poslije kažu ovako' },
    inquiry: {
      headingBefore: 'Opišite nam što imate',
      noteBefore: 'Dovoljne su dvije rečenice.',
      linkBefore: 'Ili složite rečenicu na vrhu stranice.',
      messageLabelBefore: 'Što imate i što želite riješiti?',
      noteAfter: 'Tako počinje vaš upit. Ostalo dopišite svojim riječima.',
      linkAfter: 'Promijenite rečenicu',
      messageLabelAfter: 'Još nešto? (nije obavezno)',
      contactLabel: 'Telefon ili e-mail',
      placeLabel: 'Mjesto, a broj čestice ako ga znate',
      submit: 'Pošalji upit',
      sending: 'Šaljem…',
      note: 'Odgovaramo u roku od [ROK ODGOVORA]. Podatke koristimo samo za odgovor na upit.',
      phoneLead: 'Radije biste razgovarali?',
      successTitle: 'Upit je poslan',
      successText: 'Hvala na javljanju. Odgovorit ćemo na kontakt koji ste upisali.',
    },
  },
  en: {
    hero: {
      intro: 'Land surveyors, [PODRUČJE RADA].',
      hintBefore: 'This is how people call us:',
      hintAfter: 'Your sentence:',
      start: 'I have',
      subjectLabel: 'What do you have?',
      situationLabel: 'What is it about?',
      drawingNote: 'The sketch is an example, the numbers are made up',
    },
    answer: {
      lead: 'You need a',
      prepareLabel: 'You prepare',
      workLabel: 'We do',
      doneLabel: 'In the end',
      cta: 'Send us this sentence',
    },
    other: answer(
      'Something else',
      ' and I need advice',
      'Talk with a surveyor',
      'You do not have to know what you need. Describe the situation in your own words or call us, and we will tell you the first step.',
      'Whatever you have: a document, a photo or just the address.',
      'We check what is registered and get back to you.',
      'You know what you need and what you do not.',
    ),
    services: { heading: 'People also call us about this' },
    person: {
      heading: '[IME I PREZIME] comes to the site',
      text: '[ZVANJE], licence [BROJ OVLAŠTENJA]. We work in [PODRUČJE RADA].',
      story:
        'I have been a surveyor for [BROJ GODINA] years. People mostly call me about [NAJČEŠĆI POSLOVI].\n\nBefore any work I check what is registered and tell you what you need and what you do not. [NEŠTO O VAMA]',
    },
    testimonials: { heading: 'And this is what they say afterwards' },
    inquiry: {
      headingBefore: 'Tell us what you have',
      noteBefore: 'Two sentences are enough.',
      linkBefore: 'Or build a sentence at the top of the page.',
      messageLabelBefore: 'What do you have and what would you like to solve?',
      noteAfter: 'This is how your enquiry starts. Add the rest in your own words.',
      linkAfter: 'Change the sentence',
      messageLabelAfter: 'Anything else? (optional)',
      contactLabel: 'Phone or e-mail',
      placeLabel: 'Place, and the parcel number if you know it',
      submit: 'Send enquiry',
      sending: 'Sending…',
      note: 'We reply within [ROK ODGOVORA]. We use your details only to answer this enquiry.',
      phoneLead: 'Would you rather talk?',
      successTitle: 'Enquiry sent',
      successText: 'Thank you for getting in touch. We will reply to the contact you entered.',
    },
  },
}

export const interfaceTexts = {
  hr: {
    nav: {
      services: 'Usluge',
      person: 'Tko dolazi',
      stories: 'Priče',
      inquiry: 'Upit',
      call: 'Nazovite',
      write: 'Pošaljite upit',
      skip: 'Preskoči na sadržaj',
    },
    errors: {
      contact: 'Upišite broj telefona ili e-mail na koji vam možemo odgovoriti.',
      message: 'Napišite barem jednu rečenicu o tome što trebate.',
      fix: 'Upit još nije poslan. Provjerite označena polja.',
      tooFast: 'Upit je poslan prebrzo. Pričekajte trenutak i pošaljite ponovno.',
      rateLimit: 'Previše upita u kratkom vremenu. Pokušajte ponovno za sat vremena.',
      generic: 'Upit nije spremljen. Pokušajte ponovno ili nas nazovite.',
    },
    notFound: {
      title: 'Stranica nije pronađena',
      text: 'Adresa je možda promijenjena ili stranica više ne postoji.',
      home: 'Na početnu',
    },
  },
  en: {
    nav: {
      services: 'Services',
      person: 'Who comes',
      stories: 'Stories',
      inquiry: 'Enquiry',
      call: 'Call us',
      write: 'Send an enquiry',
      skip: 'Skip to content',
    },
    errors: {
      contact: 'Enter a phone number or an e-mail address we can reply to.',
      message: 'Write at least one sentence about what you need.',
      fix: 'The enquiry has not been sent yet. Check the highlighted fields.',
      tooFast: 'The enquiry was sent too quickly. Wait a moment and send it again.',
      rateLimit: 'Too many enquiries in a short time. Try again in an hour.',
      generic: 'The enquiry was not saved. Try again or call us.',
    },
    notFound: {
      title: 'Page not found',
      text: 'The address may have changed or the page no longer exists.',
      home: 'Go to the home page',
    },
  },
}

export const settings = {
  hr: {
    footer: 'GeoInfinity j.d.o.o., [ADRESA], OIB [OIB]',
    seo: {
      title: 'GeoInfinity · geodetski ured',
      description:
        'Parcelacija, međe, upis zgrada, etažiranje i geodetske podloge. Složite rečenicu o tome što imate i odmah vidite što vam treba.',
    },
  },
  en: {
    footer: 'GeoInfinity j.d.o.o., [ADRESA], OIB [OIB]',
    seo: {
      title: 'GeoInfinity · land surveyors',
      description:
        'Parcel subdivision, boundaries, building registration and survey plans in Croatia. Build a sentence about what you have and see what you need.',
    },
  },
}

export const subjects: { key: string; text: Both<{ label: string; word: string }> }[] = [
  {
    key: 'land',
    text: { hr: { label: 'Zemljište', word: 'zemljište' }, en: { label: 'Land', word: 'land' } },
  },
  {
    key: 'house',
    text: { hr: { label: 'Kuću', word: 'kuću' }, en: { label: 'A house', word: 'a house' } },
  },
  {
    key: 'building',
    text: {
      hr: { label: 'Zgradu', word: 'zgradu' },
      en: { label: 'A building', word: 'a building' },
    },
  },
  {
    key: 'project',
    text: {
      hr: { label: 'Projekt za gradnju', word: 'projekt' },
      en: { label: 'A building project', word: 'a project' },
    },
  },
]

export const services: {
  subject: string
  drawing: DrawingKey
  pageTitle: Both<string>
  text: Both<AnswerText>
}[] = [
  {
    subject: 'land',
    drawing: 'subdivision',
    pageTitle: { hr: 'Parcelacija zemljišta', en: 'Land parcel subdivision' },
    text: {
      hr: answer(
        'Želim ga podijeliti',
        ' i želim ga podijeliti',
        'Parcelacijski elaborat',
        'Jedna čestica postaje dvije ili više. Svaka dobiva svoj broj i svoju površinu, pa se može prodati, darovati ili upisati na drugog vlasnika.',
        'Broj čestice i skicu kako biste je podijelili. U građevinskom području prvo provjeravamo što dopušta prostorni plan.',
        'Izmjerimo teren, označimo nove međne točke i izradimo elaborat.',
        'Elaborat predamo katastru. Zatim slijede njegov pregled i upis novih čestica.',
      ),
      en: answer(
        'I want to divide it',
        ' and I want to divide it',
        'Parcel subdivision survey',
        'One parcel becomes two or more. Each gets its own number and area, so it can be sold, gifted or registered to another owner.',
        'The parcel number and a sketch of how you would divide it. In building zones we first check what the zoning plan allows.',
        'We survey the land, mark the new boundary points and prepare the survey report.',
        'We submit the report to the cadastre. Their review and the registration of the new parcels follow.',
      ),
    },
  },
  {
    subject: 'land',
    drawing: 'boundary',
    pageTitle: { hr: 'Pokazivanje i označavanje međe', en: 'Boundary marking' },
    text: {
      hr: answer(
        'Ne znam gdje mu je međa',
        ', a ne znam gdje mu je međa',
        'Pokazivanje međe',
        'Granicu prema katastru prenesemo na teren i označimo, prije ograde, kupnje ili razgovora sa susjedom.',
        'Broj čestice i, ako ih imate, stare elaborate ili skice.',
        'Usporedimo katastarske podatke sa stanjem na terenu i označimo točke.',
        'Imate oznake na terenu i skicu. Ako se susjed ne slaže, objasnimo koji su sljedeći koraci.',
      ),
      en: answer(
        'I don’t know where the boundary is',
        ', but I don’t know where the boundary is',
        'Boundary marking',
        'We transfer the cadastral boundary to the ground and mark it, before you build a fence, buy or talk to the neighbour.',
        'The parcel number and any old survey reports or sketches you have.',
        'We compare the cadastral data with the situation on site and mark the points.',
        'You have marks on the ground and a sketch. If the neighbour disagrees, we explain the next steps.',
      ),
    },
  },
  {
    subject: 'land',
    drawing: 'areas',
    pageTitle: {
      hr: 'Usklađenje katastra i zemljišne knjige',
      en: 'Cadastre and land registry alignment',
    },
    text: {
      hr: answer(
        'Površine se ne slažu',
        ', a površine se ne slažu',
        'Usklađenje katastra i zemljišne knjige',
        'Brojevi čestica i površine u katastru i gruntovnici znaju se razlikovati. Utvrdimo gdje je razlika i kako se rješava.',
        'Vlasnički list i posjedovni list, ili samo broj čestice.',
        'Usporedimo oba upisa s izmjerom i izradimo elaborat ako je potreban.',
        'Znate uzrok razlike i imate elaborat za postupak pred katastrom ili sudom.',
      ),
      en: answer(
        'The areas don’t match',
        ', but the registered areas don’t match',
        'Cadastre and land registry alignment',
        'Parcel numbers and areas in the cadastre and the land registry sometimes differ. We find where the difference is and how to resolve it.',
        'The land registry and cadastral extracts, or just the parcel number.',
        'We compare both records with a survey and prepare a report if one is needed.',
        'You know the cause of the difference and have a report for the cadastre or the court.',
      ),
    },
  },
  {
    subject: 'house',
    drawing: 'unregistered',
    pageTitle: { hr: 'Upis kuće u katastar', en: 'Registering a house in the cadastre' },
    text: {
      hr: answer(
        'Nema je u katastru',
        ', a nema je u katastru',
        'Elaborat za evidentiranje zgrade',
        'Kuća postoji na terenu, ali na katastarskom planu je i dalje samo zemljište. Banka i kupac to vide odmah.',
        'Broj čestice i dozvolu ili drugi akt za kuću. Ako ga nemate, recite nam, pa provjeravamo mogućnosti.',
        'Snimimo zgradu i izradimo elaborat za upis.',
        'Elaborat predamo katastru. Zatim slijede njegov pregled i upis zgrade.',
      ),
      en: answer(
        'It is not in the cadastre',
        ', but it is not in the cadastre',
        'Building registration survey',
        'The house stands there, but the cadastral map still shows bare land. Banks and buyers notice it right away.',
        'The parcel number and the permit or another document for the house. If you have none, tell us and we will check the options.',
        'We survey the building and prepare the registration report.',
        'We submit the report to the cadastre. Their review and the registration of the building follow.',
      ),
    },
  },
  {
    subject: 'house',
    drawing: 'extension',
    pageTitle: { hr: 'Upis dogradnje u katastar', en: 'Registering a house extension' },
    text: {
      hr: answer(
        'Dogradili smo je',
        ' i dogradili smo je',
        'Elaborat za promjenu na zgradi',
        'Dogradnja mijenja oblik i površinu zgrade, pa se stari upis više ne poklapa s onim što stoji na čestici.',
        'Broj čestice i dokumente za dogradnju, ako postoje.',
        'Snimimo današnje stanje i prikažemo promjenu prema starom upisu.',
        'Elaborat predamo katastru. Zatim slijedi upis promjene.',
      ),
      en: answer(
        'We have extended it',
        ' and we have extended it',
        'Building alteration survey',
        'An extension changes the shape and area of the building, so the old record no longer matches what stands on the parcel.',
        'The parcel number and the documents for the extension, if there are any.',
        'We survey the current state and show the change against the old record.',
        'We submit the report to the cadastre. The registration of the change follows.',
      ),
    },
  },
  {
    subject: 'house',
    drawing: 'sale',
    pageTitle: { hr: 'Provjera nekretnine prije prodaje', en: 'Property check before a sale' },
    text: {
      hr: answer(
        'Kupac traži uredne papire',
        ', a kupac traži uredne papire',
        'Provjera prije prodaje',
        'Prije nego što išta naručite, pogledamo što je upisano i što stvarno stoji na čestici. Možda elaborat i ne treba.',
        'Broj čestice i rok koji ste dogovorili s kupcem.',
        'Usporedimo upise i teren.',
        'Dobijete popis onoga što nedostaje i redoslijed kojim se to rješava.',
      ),
      en: answer(
        'The buyer wants clean papers',
        ' and the buyer wants clean papers',
        'Pre-sale check',
        'Before you order anything, we look at what is registered and what actually stands on the parcel. You may not need a survey at all.',
        'The parcel number and the deadline you agreed with the buyer.',
        'We compare the records with the site.',
        'You get a list of what is missing and the order in which to solve it.',
      ),
    },
  },
  {
    subject: 'building',
    drawing: 'flats',
    pageTitle: { hr: 'Etažiranje zgrade', en: 'Dividing a building into flats' },
    text: {
      hr: answer(
        'Stanovi nisu razdvojeni',
        ', a stanovi nisu razdvojeni',
        'Plan posebnih dijelova za etažiranje',
        'Svaki stan, garaža i spremište dobivaju točan opis i površinu. To je podloga da svaki ima svog vlasnika.',
        'Broj čestice, popis suvlasnika i nacrte zgrade, ako ih imate.',
        'Izmjerimo sve prostore i izradimo plan posebnih dijelova zgrade.',
        'Imate plan za potvrdu nadležnog ureda. Zatim slijede sporazum suvlasnika i upis na sudu.',
      ),
      en: answer(
        'The flats are not separated',
        ', but the flats are not separated',
        'Condominium division plan',
        'Every flat, garage and storage room gets an exact description and area. This is the basis for each to have its own owner.',
        'The parcel number, a list of co-owners and the building drawings, if you have them.',
        'We measure all the spaces and draw up the condominium plan.',
        'You have a plan for the competent office to certify. The co-owners’ agreement and court registration follow.',
      ),
    },
  },
  {
    subject: 'building',
    drawing: 'floorplan',
    pageTitle: { hr: 'Snimka postojećeg stanja zgrade', en: 'Survey of an existing building' },
    text: {
      hr: answer(
        'Nacrta više nema',
        ', a nacrta više nema',
        'Snimka postojećeg stanja',
        'Za obnovu ili prenamjenu projektantu treba zgrada kakva jest, a ne kakva je bila u starom nacrtu.',
        'Pristup svim prostorima i kontakt projektanta.',
        'Izmjerimo zgradu i nacrtamo tlocrte, presjeke i pročelja.',
        'Projektant dobije nacrte u formatu u kojem radi.',
      ),
      en: answer(
        'The drawings are gone',
        ', but the drawings are gone',
        'Survey of the existing building',
        'For a renovation or change of use, the designer needs the building as it is, not as it was in the old drawings.',
        'Access to all the spaces and the designer’s contact.',
        'We measure the building and draw floor plans, sections and elevations.',
        'The designer gets drawings in the format they work in.',
      ),
    },
  },
  {
    subject: 'project',
    drawing: 'topography',
    pageTitle: { hr: 'Geodetska podloga za projektiranje', en: 'Topographic survey for design' },
    text: {
      hr: answer(
        'Arhitekt traži podlogu',
        ', a arhitekt traži podlogu',
        'Geodetska podloga za projektiranje',
        'Arhitektu treba točan plan čestice s visinama, objektima, vodovima i međama.',
        'Broj čestice i kontakt arhitekta. S njim izravno dogovorimo opseg.',
        'Snimimo teren i izradimo podlogu za projekt.',
        'Arhitekt dobije podlogu i može početi crtati.',
      ),
      en: answer(
        'The architect needs a site plan',
        ' and the architect needs a site plan',
        'Topographic survey for design',
        'The architect needs an accurate plan of the parcel with heights, structures, utilities and boundaries.',
        'The parcel number and the architect’s contact. We agree the scope with them directly.',
        'We survey the site and prepare the base plan for the project.',
        'The architect gets the plan and can start drawing.',
      ),
    },
  },
  {
    subject: 'project',
    drawing: 'setout',
    pageTitle: { hr: 'Iskolčenje građevine', en: 'Building set-out' },
    text: {
      hr: answer(
        'Izvođač počinje kopati',
        ' i izvođač počinje kopati',
        'Iskolčenje građevine',
        'Položaj buduće zgrade prenosimo iz projekta na teren, prije prvog iskopa.',
        'Glavni projekt, dozvolu i datum početka radova.',
        'Označimo osi i visine na gradilištu.',
        'Izvođač ima oznake na terenu, a vi elaborat iskolčenja za gradilišnu dokumentaciju.',
      ),
      en: answer(
        'The contractor is about to dig',
        ' and the contractor is about to dig',
        'Building set-out',
        'We transfer the position of the future building from the design to the ground, before the first excavation.',
        'The main design, the permit and the start date of the works.',
        'We mark the axes and heights on site.',
        'The contractor has marks on the ground, and you have the set-out report for the site documents.',
      ),
    },
  },
  {
    subject: 'project',
    drawing: 'utilities',
    pageTitle: { hr: 'Snimanje vodova', en: 'Utility survey' },
    text: {
      hr: answer(
        'Polažemo vodove',
        ' i polažemo vodove',
        'Snimanje vodova',
        'Cijevi i kabeli snimaju se dok je rov otvoren. Poslije se vide samo na planu.',
        'Trasu, vrstu voda i datum kada rov ostaje otvoren.',
        'Snimimo položaj i dubinu voda prije zatrpavanja.',
        'Izradimo elaborat za katastar infrastrukture.',
      ),
      en: answer(
        'We are laying utilities',
        ' and we are laying utilities',
        'Utility survey',
        'Pipes and cables are surveyed while the trench is open. Afterwards they exist only on the plan.',
        'The route, the type of utility and the date when the trench stays open.',
        'We survey the position and depth of the line before backfilling.',
        'We prepare the report for the infrastructure cadastre.',
      ),
    },
  },
  {
    subject: 'project',
    drawing: 'asbuilt',
    pageTitle: { hr: 'Geodetska snimka izvedenog stanja', en: 'As-built survey' },
    text: {
      hr: answer(
        'Gradnja je pri kraju',
        ' i gradnja je pri kraju',
        'Geodetska snimka izvedenog stanja',
        'Za uporabnu dozvolu treba pokazati što je stvarno izgrađeno i gdje.',
        'Dozvolu, projekt i planirani datum tehničkog pregleda.',
        'Snimimo izgrađeno stanje.',
        'Imate snimku za tehnički pregled i elaborat za upis zgrade.',
      ),
      en: answer(
        'Construction is almost finished',
        ' and construction is almost finished',
        'As-built survey',
        'The use permit requires proof of what was actually built and where.',
        'The permit, the design and the planned date of the technical inspection.',
        'We survey what has been built.',
        'You have the survey for the technical inspection and the report for registering the building.',
      ),
    },
  },
]

// Predlošci: izjave i slučajevi moraju biti stvarni, pa se upisuju samo kao skice.
export const testimonials: Both<{ quote: string; author: string; detail: string }>[] = [
  {
    hr: { quote: '[IZJAVA KLIJENTA]', author: '[IME KLIJENTA]', detail: '[POSAO I MJESTO]' },
    en: { quote: '[IZJAVA KLIJENTA]', author: '[IME KLIJENTA]', detail: '[POSAO I MJESTO]' },
  },
]

type StoryText = { title: string; place: string; problem: string; work: string; result: string }

export const stories: { service: string; text: Both<StoryText> }[] = [
  {
    service: 'Elaborat za evidentiranje zgrade',
    text: {
      hr: {
        title: 'Kuća koje nije bilo u katastru',
        place: '[MJESTO], [GODINA]',
        problem:
          'Kuća je stajala na terenu, a na katastarskom planu je i dalje bilo samo zemljište. [KAKO JE VLASNIK TO OTKRIO]',
        work: 'Snimili smo kuću i izradili elaborat za upis. [ŠTO JE BILO POSEBNO]',
        result: '[KAKO JE ZAVRŠILO I KOLIKO JE TRAJALO]',
      },
      en: {
        title: 'The house that was not in the cadastre',
        place: '[MJESTO], [GODINA]',
        problem:
          'The house stood there, but the cadastral map still showed bare land. [KAKO JE VLASNIK TO OTKRIO]',
        work: 'We surveyed the house and prepared the registration report. [ŠTO JE BILO POSEBNO]',
        result: '[KAKO JE ZAVRŠILO I KOLIKO JE TRAJALO]',
      },
    },
  },
  {
    service: 'Pokazivanje međe',
    text: {
      hr: {
        title: 'Ograda koja je čekala među',
        place: '[MJESTO], [GODINA]',
        problem: 'Vlasnik je htio ograditi zemljište, a nije znao gdje mu je međa. [DETALJI]',
        work: 'Prenijeli smo granicu iz katastra na teren i označili točke. [ŠTO JE BILO POSEBNO]',
        result: '[KAKO JE ZAVRŠILO I KOLIKO JE TRAJALO]',
      },
      en: {
        title: 'The fence that waited for a boundary',
        place: '[MJESTO], [GODINA]',
        problem:
          'The owner wanted to fence the land but did not know where the boundary was. [DETALJI]',
        work: 'We transferred the cadastral boundary to the ground and marked the points. [ŠTO JE BILO POSEBNO]',
        result: '[KAKO JE ZAVRŠILO I KOLIKO JE TRAJALO]',
      },
    },
  },
]

export const storiesPage = {
  hr: {
    title: 'Priče s terena',
    intro: 'Problemi koje smo riješili. Možda je među njima i vaš.',
    problemLabel: 'Što je bio problem',
    workLabel: 'Što smo napravili',
    resultLabel: 'Kako je završilo',
    sameLead: 'I vi biste rekli:',
    closing: 'Imate nešto slično?',
  },
  en: {
    title: 'Stories from the field',
    intro: 'Problems we have solved. Yours may be among them.',
    problemLabel: 'What the problem was',
    workLabel: 'What we did',
    resultLabel: 'How it ended',
    sameLead: 'Would you say the same?',
    closing: 'Do you have something similar?',
  },
}

export type PageText = { slug: string; title: string; intro: string; body: string[] }

export const pages: Both<PageText>[] = [
  {
    hr: {
      slug: 'privatnost',
      title: 'Privatnost',
      intro: 'Što radimo s podacima koje nam pošaljete.',
      body: [
        'Voditelj obrade je GeoInfinity j.d.o.o., [ADRESA], OIB [OIB].',
        'Kad pošaljete upit, spremamo telefon ili e-mail, mjesto i poruku koju ste upisali. Koristimo ih samo da bismo odgovorili na upit i dogovorili posao.',
        'Upite čuvamo [ROK ČUVANJA]. Ne prodajemo ih i ne koristimo za oglašavanje.',
        'Možete zatražiti uvid, ispravak ili brisanje svojih podataka na [E-MAIL]. Pritužbu možete podnijeti Agenciji za zaštitu osobnih podataka.',
      ],
    },
    en: {
      slug: 'privacy',
      title: 'Privacy',
      intro: 'What we do with the details you send us.',
      body: [
        'The data controller is GeoInfinity j.d.o.o., [ADRESA], OIB [OIB].',
        'When you send an enquiry, we store the phone number or e-mail, the place and the message you entered. We use them only to answer the enquiry and arrange the work.',
        'We keep enquiries for [ROK ČUVANJA]. We do not sell them or use them for advertising.',
        'You can ask to see, correct or delete your data at [E-MAIL]. You can lodge a complaint with the Croatian Personal Data Protection Agency.',
      ],
    },
  },
  {
    hr: {
      slug: 'impressum',
      title: 'Impressum',
      intro: 'Podaci o društvu.',
      body: [
        'GeoInfinity j.d.o.o., [ADRESA]',
        'OIB [OIB], MBS [MBS], upisano kod [REGISTARSKI SUD]',
        'Temeljni kapital [IZNOS], uplaćen u cijelosti. Član uprave: [IME I PREZIME].',
        'IBAN [IBAN], [BANKA]',
      ],
    },
    en: {
      slug: 'imprint',
      title: 'Imprint',
      intro: 'Company details.',
      body: [
        'GeoInfinity j.d.o.o., [ADRESA]',
        'OIB [OIB], MBS [MBS], registered with [REGISTARSKI SUD]',
        'Share capital [IZNOS], paid in full. Management board member: [IME I PREZIME].',
        'IBAN [IBAN], [BANKA]',
      ],
    },
  },
]
