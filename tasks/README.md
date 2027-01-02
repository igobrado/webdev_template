# Taskovi

Status: `todo` → `in-progress` → `done`. Brojevi taskova su jedinstveni kroz sve faze.

| Faza | Mapa | Taskovi | Sadržaj | Status |
|---|---|---|---|---|
| 1 | [01-recenica](01-recenica/00-INDEX.md) | 01–06 | Stranica po prijedlogu 1 i CMS za sve tekstove | in-progress |

## Kako radi
- Faza je mapa `NN-ime/` s `00-INDEX.md` (popis taskova, bilješke, odstupanja) i jednim fileom po tasku.
- Task se piše po predlošku [_predlozak-task.md](_predlozak-task.md), indeks faze po [_predlozak-faza.md](_predlozak-faza.md).
- Task stane u jednu sesiju i završava jednim commitom `Task NN: opis`.
- Novi posao ide u aktivnu fazu ili, ako je nova cjelina, u novu mapu i redak u tablici iznad.
