---
name: new-site
description: Pretvara svježu kopiju templatea u konkretan projekt - razgovor o cilju, ime i domena, popunjeni PROJECT.md i DESIGN.md te prva faza taskova. Koristi na početku nove web stranice.
disable-model-invocation: true
---

# Nova stranica iz templatea

Cilj: na kraju postoje dogovoreni opseg i lista taskova. Stranicu u ovom skillu ne gradiš.

1. **Stanje.** Pogledaj `project.env` i `docs/PROJECT.md`. Ako je projekt već postavljen (ime nije `webdev-template`, a PROJECT.md popunjen), reci to i stani.
2. **Razgovor.** Pitaj samo ono što korisnik još nije rekao, u najviše dva kruga:
   - čime se bavi, tko su posjetitelji i koju jednu radnju trebaju napraviti
   - ime, naslov i domena
   - koje stranice trebaju, što vlasnik sam uređuje, koji jezici
   - postoje li logo, boje, tekstovi, fotografije i stranice koje im se sviđaju
   - posebne funkcije (rezervacije, plaćanje, prijava korisnika) i rok
3. **Ime.** Pokreni `make init NAME=… TITLE="…" DOMAIN=…`. Zatim `make setup` ako nema `.env`.
4. **`docs/PROJECT.md`.** Popuni ga odgovorima. Što nije poznato, upiši pod "Otvorena pitanja"; ništa ne izmišljaj.
5. **Opseg.** Usporedi potrebe s onim što template već ima (`docs/ARCHITECTURE.md`). Reci što se dodaje, a što se briše (npr. engleski jezik). Odstupanje od stacka obrazloži i pričekaj potvrdu.
6. **Taskovi.** Prema `tasks/README.md` napravi prvu fazu `tasks/01-izgradnja/`. Uobičajen redoslijed: dizajn smjer → tokeni i okvir → model sadržaja → stranice → forme i integracije → SEO i pristupačnost → objava. Svaki task mora stati u jednu sesiju.
7. **Završetak.** Pokaži popis taskova i otvorena pitanja. Predloži prvi task, obično vizualni smjer s agentom `ui-ux-designer`.

Stranicu "Privatnost" i pravne tekstove navedi kao zadatak vlasnika: predložak nije pravni savjet.
