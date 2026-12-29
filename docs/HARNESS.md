# Agent harness

Tri sloja, od općeg prema projektu. Niži sloj u tablici ima prednost.

| Sloj | Gdje | Uloga |
|---|---|---|
| Skillovi | `tools/agent-harness/` (submoduli) | opće znanje, učitava se po potrebi |
| Agenti i pravila | `.claude/agents/`, `.claude/rules/` | uloge i pravila za ovaj stack; pravila se učitaju kad se dira odgovarajući dio koda |
| Projekt | `CLAUDE.md`, `docs/`, `tasks/` | što se gradi i kako izgleda |

## Područja
| Područje | Agent | Pravila | Skillovi |
|---|---|---|---|
| UI/UX dizajn | `ui-ux-designer` | `design.md` | `frontend-design`, `ui-ux-pro-max`, `react:web-design-guidelines` |
| Frontend | `frontend-dev` | `frontend.md` | `react:vercel-react-best-practices`, `react:vercel-composition-patterns` |
| Backend | `backend-dev` | `backend.md` | `payload:payload` |
| Baza | `database-engineer` | `database.md` | `postgres:supabase-postgres-best-practices` |
| Pregled i proces | agenti plugina `agent-skills` | `CLAUDE.md` | `agent-skills:*` |

Skillovi projekta: `/new-site` (postavljanje novog projekta) i `/next-task` (sljedeći task do commita).

## Submoduli
| Mapa | Izvor | Verzija | Što se koristi | Licenca |
|---|---|---|---|---|
| `agent-skills` | addyosmani/agent-skills | `0.6.21` | cijeli plugin | MIT |
| `anthropic-skills` | anthropics/skills | `719bc4d` | samo `frontend-design` | `LICENSE.txt` u mapi skilla |
| `ui-ux-pro-max-skill` | nextlevelbuilder/ui-ux-pro-max-skill | `v2.15.0` | cijeli plugin | MIT |
| `vercel-skills` | vercel-labs/agent-skills | `18e8440` | tri React/UI skilla | MIT (navedeno u README-u) |
| `payload-skills` | payloadcms/skills | `832d5bc` | samo `payload` | MIT (navedeno u README-u) |
| `supabase-skills` | supabase/agent-skills | `v0.1.9` | samo Postgres skill | MIT |

Što je od svakog repozitorija uključeno, određuje `tools/agent-harness/.claude-plugin/marketplace.json`. Kod djelomično uključenih `source` mora pokazivati na podmapu `skills/`: iz korijena repozitorija Claude Code učita sve skillove i MCP servere koje nađe.

## Nadogradnja
Skillovi ulaze u kontekst agenta, pa se nova verzija pregleda prije prihvaćanja. Submoduli se ne ažuriraju sami.

```bash
cd tools/agent-harness/<mapa>
git fetch --depth 1 origin tag <tag>     # ili: git fetch --depth 1 origin <commit>
git diff HEAD FETCH_HEAD -- skills agents hooks .claude
git checkout FETCH_HEAD
cd - && make harness-check && git add tools/agent-harness
```

Upiši novu verziju u tablicu iznad.

## Prilagodba
- **Isključivanje samo kod sebe:** `"enabledPlugins": { "ui-ux-pro-max@webdev-harness": false }` u `.claude/settings.local.json`.
- **Drugi stack** (npr. bez CMS-a): makni plugin iz `settings.json`, prilagodi pravila i agente. Struktura ostaje.
- **Novo pravilo:** ako se ista greška ponovi, dodaj jedan redak u odgovarajući file u `.claude/rules/`. Dugačka pravila nitko ne slijedi.
- **MCP** nije uključen. Preglednik se provjerava kroz Playwright (`make e2e`).
