# 05 — Quality, roadmap and repository

P06–P09, P10 O04/O09/O12/O18/O23/O24. All tests, targets and experiments here are plans, not executed results. Core tests are deterministic and required before release.

## Test strategy and coverage

| Product case | Test level and assertions |
|---|---|
| P1-01/02 | Playwright guest route/place list/detail, deep link/locale, full free route, ordered stops/auxiliary activities, attribution, unpublished 404; DB reference tests. |
| P1-03 | Unit guest reducer/schema, browser reload and storage failure; SQL owner/duplicate/FK policies; E2E collection create/edit/reorder/remove, bookmark independent from collection. |
| P1-04/05 | Unit pure matching with exact/acceptable IDs, tie-break stable across input permutations, route preserved unchanged; E2E both quiz result types. |
| P1-06/07 | Hard constraint violation, null/empty distinction, known time over budget, route unknown duration, unsupported transport, missing place, no overlap, no candidates; never fabricate or relax. |
| P1-08/09 | Change answers, previous saved unchanged, failure/retry preserving draft and prior valid result, lost response and duplicate mutation, conflict returns latest version. |
| P1-10 | Guest sign-in merge into empty and existing accounts, duplicate retry, same-title collection retained, unavailable IDs, rejected import, logout isolation, second account/device; RLS direct malicious calls. |
| P1-11 | RU/EN routing, complete translations, browser back, screenreader labels, keyboard and touch alternatives, reduced motion; mobile viewport, contrast/axe checks and human testing. |
| P1-12 | Fixture-only environment and production import guard, mock labels; publisher validation, rights, reference and withdrawal tests. |
| P1-13 | Dependency/env/source review: no AI SDK/keys/AI runtime calls/agent UI or preparatory scaffolding. No network to model provider. |
| P1-14 | Explicit start, mark/unmark, resume reload, completion, snapshot stability after editorial revision, withdrawn stop warning, owner isolation; slice 4. |

Fixtures: 8–12 explicitly fictional places across two regions, 3–4 authored-style mock routes with ordered place/auxiliary stops, known/unknown transport and duration, differing interests, one draft and withdrawal case. Include historical P13 schedule conflict as synthetic validation scenario without making real recommendation. Stable IDs and expected cases in files, not production content. Seed DB locally; test public and private projections. Separate expert dataset only after rights/approval: actual diverse cases, acceptable alternatives, negative/no-match and hard constraints. No fixed catalog size for release; actual demand coverage and content rights matter. Hold out some real expert cases from quiz tuning.

Use Vitest for pure matching/validation/reducer and sync component tests; Playwright for async Server Components, auth flows, routing, failure and browser integration [S13–14]. SQL integration local Supabase with anon, user A, user B, direct API/RPC; never rely only on UI. CI: frozen install, lint, format check, tsc --noEmit, unit, migration reset+generated types consistency, DB tests, production build, Playwright against isolated instance; PR review for security/publishing changes. Pin versions/Node/pnpm, use dependency update PRs. Avoid snapshot-heavy tests and full visual testing infrastructure. Tests are evidence of specified behavior, not proof all real itineraries are safe.

## Minimal experiments / decision gates

| ID | Question / method | Acceptance or action |
|---|---|---|
| X01 Setup compatibility | Install supported Next 16.x patch + React peers + Node24 + selected libs; frozen build, SSR/auth and locale preview; check advisories/licenses. | No peer/runtime conflict or critical unmitigated advisories; pin exact versions. Replace only failing optional dependency. |
| X02 Guest persistence | Chromium/WebKit/mobile real browsers, storage disabled/quota, reload, two tabs, account import retry and conflict. | No silent loss or false save success; if guest-local unacceptable, evaluate anonymous Auth as separate change, not prebuilt. |
| X03 Quiz relevance | Expert labels at least 20 representative cases provisionally; compare filter-only vs overlap count using same catalog, record eligible set, no-match, explanation and expert acceptability. | Zero known hard/reference violations; choose simplest acceptable method; revise taxonomy/coverage before more algorithms. No numeric relevance claim until observed. |
| X04 Quiz vs browse | Counterbalanced tasks with 8–12 RU participants provisionally, same content, measure time to suitable choice, confidence, usefulness, no-match comprehension; then EN sample. | Quiz adds observable value or simplify questions; small exploratory sample not statistical proof. |
| X05 Public performance | Preview realistic resized photos, mobile throttling and real Georgia network, 20 concurrent requests as exploratory workload, cold/warm; capture p50/p95 server duration, transfer and errors. | Provisional p95 quiz response <1s excluding user network, public LCP <=2.5s at 75th percentile when real sample sufficient; no cache leak. If slow, reduce media/queries then public cache. |
| X06 Editorial workflow | One actual route with auxiliary stops and several places; measure preparation/review/publish/update/withdrawal, compare author text/order and translation. | Expert can approve without editing SQL; no broken references, no unapproved publication. Consider simple editorial UI only if bottleneck. |
| X07 Access/recovery | Cross-user direct DB tests, SSR cache/session isolation, restore to isolated DB+media, test deletion. | Zero known critical privacy/access bugs, successful restore and documented actual RPO/RTO before public. |
| X08 Accessibility/UX | Mobile card navigation, back/scroll, keyboard/screenreader, reduced motion, locale. | Critical journeys accessible without gestures; revise layout before animation. |

## Implementation roadmap (no schedule promise)

| Slice | Deliverable and exit |
|---|---|
| 0 Setup (separately authorized) | Documentation consolidated; initialize single Next repo, lock dependencies, local Supabase, CI, basic design tokens and locale shell; X01. No production deployment by design task. |
| 1 Browse and Save | Small mock catalog, public route/place lists/details, ordered stops, guest-local bookmark and simple saved list; acceptance P1-01,02, relevant 03,09,11,12,13. |
| 2 Personal Collections | Guest collection CRUD/reorder, saved routes and public sharing where applicable; guest persistence checks. |
| 3 Quiz Matching | Explicit result type, structured answers, deterministic filtering/ranking, shared result views, no-match/retry; X03/04 and P1-04–08. |
| 4 Product Integration | Saved-based route bookmarks and manual place visit marks, feedback, language and accessibility. Home/navigation polish deferred by the owner. X08. |
| 5 Real Content and Closed Pilot | Rights and Olya approval, manually reviewed translations/facts, production safeguards, analytics consent, actual usability/coverage and perf, support/recovery; X05/06/07. |
| 6 Identity and Guest Import | Optional sign-in, account profile, cloud library sync, explicit guest bookmark and collection import, account export/delete and ownership tests; X02/07. Final pre-release slice. |
| 7 Public Free Release | Gate review; published basic authored routes permanently free, both quiz types, collections, account/guest contract, no AI. Phase 2 requires separate authorization. |

Real content work and interviews can proceed alongside slices (without bulk ingestion or unapproved publication). Early design prototype for Home and cards, not full visual design system. No dependency on future AI design.

## First vertical slice implementation plan

Goal: open app as guest, discover a mock authored route, see its ordered visits and place details, save/unsave a place, open saved list and reload without losing it. No account or full collection editor yet. Mock environment clearly labeled; no public travel recommendations. Work in small PRs:

1. Setup only after authorization: project scripts, Node/pnpm lock, locale route/messages, semantic layout, CI and local DB migration seed. Verify clean clone starts from documented commands.
2. Catalog schema subset: places/text, routes/text/stops, safe attribution/status, fixture images. Local seed has draft and mock; RLS read-only. Validate stable references and ordered stops; no unused future columns.
3. Read-only public query functions and DTOs; build lists/detail URLs, shared cards and author sequence; 404/error/empty, RU/EN placeholder content clearly synthetic. Browser back/focus, responsive image sizes.
4. Guest library module: schema/version, desired state save/unsave, storage read/write errors, saved view. Handle hydration without server access to localStorage, accessible pending state and clear local-device limitation. No auth initialization or server user for guest.
5. Tests: content invariants, public read policies, E2E route → place → save → reload → unsave; failure, draft 404, locale and keyboard; scope review. Record measured smoke results and issues. Exit when first slice flows work, no critical failures, no mock as real. Optional preview only if explicitly authorized and isolated.

## Repository organization

The tree includes directories planned for later slices. The current setup includes the locale shell, local migration and seed, and CI.

```text
AGENTS.md
README.md
.gitignore
docs/                     # map, product, technical, decisions, deferred, history
src/app/[locale]/         # routes/layouts, thin composition and feature entry points
src/features/catalog/     # published queries, DTOs, content validation
src/features/library/     # guest persistence, cloud operations in slice 6
src/features/quiz/        # deterministic matching in slice 3
src/features/trips/       # manual trip when slice 4 arrives
src/components/ui/       # reusable accessible primitives when shared
src/components/shared/   # shared cards and controls when justified
src/lib/supabase/        # only the clients actually needed
src/i18n/
messages/{ru,en}.json
public/
fixtures/                 # synthetic data, never public production seed
supabase/migrations/
supabase/tests/
supabase/seed.sql
scripts/                  # validated editorial import when real content arrives
tests/e2e/                # browser flows; unit tests colocated as useful
.github/workflows/        # CI as corresponding checks become executable
```

Create only directories required by the current slice. One Next.js application, no packages workspace, no speculative shared layers, dependency injection framework or Phase 2 scaffolding. Follow framework conventions; keep domain logic independent of React/DB wherever practical. See [domain terminology](../domain.md) and [agent instructions](../../AGENTS.md).

### Development workflow

Use one task tracker (GitHub Issues if GitHub is used), with an outcome, relevant requirement/ADR references, scope, exclusions, acceptance criteria and verification. Work in small independently reviewable changes, preferably short-lived branches and pull requests into `main`. Avoid redundant status files and permanent development branches. Use worktrees only when parallel work is actually independent. PR acceptance: requirement IDs, scope, changed files, checks actually run, migration/security implications and limitations. Use protected main and required checks where available; keep CI permissions least-privilege. Add dependency update automation when package setup exists.

At Setup, resolve supported Next.js and Node versions, lock dependencies and consult version-matched framework documentation. If the installed Next.js release supplies managed agent instructions, preserve the generated block; use package-local docs when available and official version-matched docs otherwise. Do not duplicate framework documentation in Hinki's own docs.

The [local development instructions](../../README.md#local-development) list the implemented commands. Current CI covers a frozen install, lint, formatting, types, production build, locale smoke tests, and local database migrations and pgTAP tests. Add unit tests and public API tests when the corresponding catalog and library code lands. Use non-production databases and synthetic content for local and preview tests. Remote deployment and destructive operations require authorization.
