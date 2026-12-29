---
name: next-task
description: Uzima sljedeći otvoreni task iz tasks/ i provodi ga do kraja - implementacija, provjera, status i commit. Koristi kad korisnik kaže "sljedeći task", "nastavi" ili navede broj taska.
---

# Sljedeći task

1. U `tasks/README.md` nađi aktivnu fazu, pa u njezinu `00-INDEX.md` prvi task sa statusom `todo` čije su ovisnosti `done`. Ako je korisnik naveo broj, uzmi taj.
2. Pročitaj cijeli task i dijelove dokumentacije na koje se poziva. Ako radno stablo ima tuđe nespremljene promjene, reci to prije početka.
3. Postavi status `in-progress`.
4. Implementiraj samo opseg taska. Pravila za područje su u `.claude/rules/`.
5. Prođi svaki kriterij prihvaćanja i pokreni navedene provjere, najmanje `make check`. Što ne prolazi, popravi; task s neuspjelom provjerom ne ide u `done`.
6. Postavi status `done`, dopiši bilješku od 1 do 3 retka za sljedeće taskove i odstupanja ako ih ima.
7. Commit: `Task NN: kratak opis`. Bez pusha.

Ako task traži odluku koju dokumentacija ne pokriva, odaberi najjednostavnije rješenje koje zadovoljava kriterije i zapiši ga u "Odstupanja". Pitaj samo ako je odluka skupa za promijeniti (model podataka, vanjski servis, trošak).
