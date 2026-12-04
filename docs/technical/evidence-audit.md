# 07 — Evidence, open questions and critical audit

Date 2026-12-02. Desk research, not executed integration or benchmark. Product source is the attached v0.4.0 archive, not old technical design. References below support concrete platform capabilities/constraints; they do not prove this application meets its targets.

## Source coverage

Inspected archive structure and active scope sections of all 17 Markdown files (README, AGENTS and docs/01–15), including current decision index, individual register structure, audit and route example. Historical Phase 2 sections treated as retained context, not researched as implementation. Parsed all 425 decision rows and counted locators; reported generating `decision-trace.tsv` with original text/status and thematic group pointers in the original technical design. That file is absent from the supplied combined archive. For this consolidation, use the [individual product register](../decisions/product-register.md), [thematic applicability index](../decisions/product-index.md) and [document map](../README.md) instead; no per-ID technical trace was reconstructed or claimed. This is grouped applicability, not a fresh individual ratification or semantic audit of all 425 decisions. Reopened prior v0.1.0 archive and ADR index/README to map all 15 ADRs; no claim to independently verify every old technical paragraph. Source export JSON, original screenshot, current Figma, real catalog and Olya's approvals were not supplied in that technical-design input and were not independently examined in that research. No product document modified during the original technical-design research; subsequent repository consolidation reorganizes the documents without changing the product baseline.

- README/AGENTS: hard Phase 1 boundary, English convention, free catalog and optional progression.
- P01/P02/P03: audience, approved routes/places, quiz, guest and collections, mobile UX, RU/EN.
- P04/P05: minimal content model and deterministic matching, known/unknown, preserve route order; historical AI sections inactive.
- P06/P07/P08/P09: tests P1-01–14, useful outcome metrics, progressive validation and browse-first roadmap.
- P10: active questions mapped below, no Phase 2 research dependency.
- P11/P12/P14/P15: historical status versus present applicability, D417–425 controlling, trace provenance limitations.
- P13: route source note illustrates auxiliary activities and seasonal conflict, not independently verified fact.

## External evidence register

Official docs retrieved during this research. Some documentation crawl dates predate this session; verify exact release/package/plan settings before installation or purchase. No vendor marketing claim treated as benchmark.

| ID | Official source | Supported claim / implication |
|---|---|---|
| S01 | https://nextjs.org/support-policy ; https://nextjs.org/blog | 16.x Active LTS; patch/security guidance; pin supported stable version at setup. |
| S02 | https://nodejs.org/en/about/previous-releases | Node 24 LTS remains supported; no need for newest runtime. |
| S03 | https://vercel.com/docs/functions/runtimes/node-js/node-js-versions ; https://vercel.com/changelog/node-js-24-lts-is-now-generally-available-for-builds-and-functions | Node 24 supported for Vercel builds/functions. |
| S04 | https://next-intl.dev/docs/routing/configuration ; https://next-intl.dev/docs/routing/middleware | Locale prefixes and proxy composition; actual integration needs test. |
| S05 | https://nextjs.org/docs/app/guides/authentication ; https://nextjs.org/docs/app/guides/data-security ; https://nextjs.org/docs/app/getting-started/mutating-data | Server action validation, per-entry authorization, data access boundary. |
| S06 | https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs ; https://supabase.com/docs/guides/auth/server-side/advanced-guide | SSR cookies, proxy refresh, claims validation, personalized caching risk. |
| S07 | https://nextjs.org/docs/app/api-reference/file-conventions/metadata ; https://nextjs.org/docs/app/guides/incremental-static-regeneration ; https://nextjs.org/docs/app/getting-started/revalidating | Public metadata/ISR available; invalidation semantics differ, use deliberately. |
| S08 | https://supabase.com/docs/guides/auth/auth-anonymous ; https://supabase.com/docs/guides/auth/auth-identity-linking | Anonymous auth and linking are alternatives, with abuse/identity considerations; not selected for first slice. |
| S09 | https://supabase.com/docs/guides/database/postgres/row-level-security ; https://supabase.com/docs/reference/javascript/auth-getclaims | RLS policies with auth.uid, claims and direct API boundary. |
| S10 | https://supabase.com/docs/guides/storage/security/access-control ; https://supabase.com/docs/guides/auth/auth-captcha | Storage policy/public object distinction, CAPTCHA option. |
| S11 | https://supabase.com/docs/guides/platform/backups | DB backup excludes actual Storage objects; separate backup required. |
| S12 | https://developers.google.com/maps/documentation/urls/get-started | Maps URLs launch cross-platform without API key; no route API needed for navigation links. |
| S13 | https://nextjs.org/docs/app/guides/testing/vitest | Unit test integration, async server components best covered by E2E. |
| S14 | https://nextjs.org/docs/app/guides/testing/playwright | Production build and browser E2E testing. |
| S15 | https://vercel.com/pricing ; https://vercel.com/docs/plans/hobby ; https://vercel.com/docs/plans/pro-plan | Hobby personal/noncommercial restriction, Pro costs/allowances verify at provisioning. |
| S16 | https://supabase.com/pricing | Pro plan subscription $25; compute/usage/extra projects separately considered. |
| S17 | https://supabase.com/docs/guides/local-development ; https://supabase.com/docs/guides/local-development/database-migrations ; https://supabase.com/docs/guides/local-development/seeding-your-database | Local CLI stack, migrations, reproducible seed. |
| S18 | https://nextjs.org/docs/app/api-reference/components/image ; https://vercel.com/docs/image-optimization | Responsive sizing, remote patterns, optimization usage. |
| S19 | https://vercel.com/docs/image-optimization/limits-and-pricing | Photo pipeline is metered; image counts/transform/egress verify actual plan. |
| S20 | https://vercel.com/docs/analytics ; https://vercel.com/docs/analytics/custom-events | Optional managed page/custom events alternative, not mandatory. |

No external review of every library license or transitive dependency, no hands-on benchmarks, provider accounts, network tests or user research. Node/Next supported lines verified, not exact latest patch claims. Tailwind, TypeScript, Zod, pnpm, lucide-react, ESLint, Prettier selections retained as common implementation defaults; precise compatibility/security/license check X01. Email OTP delivery requires SMTP configuration and actual flow test. No legal or partnership conclusion.

## Active open questions disposition (P10)

| ID | Design answer / remaining verification |
|---|---|
| O02 | Stack T-01/02/05, X01 pending |
| O03 | 02 proposed schema, validate actual catalog X06 |
| O04 | Mock fixtures and tests in 05, not implemented |
| O05 | T-06 pure matching, X03 |
| O06 | Existing authored route selected; novel assembly deferred, explicit working interpretation |
| O07 | Explicit type, short quiz, interests overlap, X03/04; actual catalog options open |
| O09 | Native scroll snap/controls, X08, Figma not reviewed |
| O11 | Simple Home/Quiz/Library and public links, prototype X08 |
| O12 | Explicit manual trip and snapshot, one active default, slice 4 |
| O13 | sessionStorage draft/last result, no empty history; recents evidence-gated |
| O14 | Local guest + optional email OTP cloud/import, X02/07; storage-loss limitation explicit |
| O15 | Private collections and independent saves, copy public links only, provisional bounds |
| O16 | RU/EN locale routes, manual translation, native accessible controls; X08 |
| O17 | Content/partnership rights unconfirmed, blocks real public publication |
| O18 | Small approved expert sample required, actual inventory unknown |
| O20 | Manual critical facts + external map links; live sources not needed now |
| O21 | Privacy policy/retention/controller/region need approval; RLS and deletion tests planned |
| O22 | Feedback contact and staffed process required; no expert SLA promise |
| O23 | Correctness gates, performance and usefulness provisional; real test evidence needed |
| O24 | Interviews/survey and counterbalanced browse vs quiz pilot, X04, consent |
| O25 | Public canonical URLs/sitemap/share; marketing/channel expansion deferred |

O01 original export audit historical; O08/O10/O19 and P2-01–06 entirely deferred. No research or scaffolding for them.

## Risk register and release gates

| Risk | Severity / treatment | Gate |
|---|---|---|
| Rights/partner approval absent | High; do not publish real content without explicit rights and approval | Expert pilot/public |
| Catalog undercovers quiz choices | High product risk; select questions after sample audit, no-match honest, test against browse | X03/04/06 |
| Unverified/seasonal logistics | High traveler trust/safety; visible caveats, known critical facts reviewed, no date-specific claims | X06 |
| RLS or cached cookie leak | High; direct API and isolation tests, no shared personalized response | X07 |
| Guest browser loss/import conflicts | Medium/high; disclose limitation, export, idempotent merge, no silent clear | X02 |
| RU/EN editorial load | Medium; small reviewed catalog, no automatic translation | X06 |
| Image performance/cost | Medium; resize, responsive sizes, real mobile test, spend alarms | X05 |
| Email delivery/abuse | Medium; verified sender, bounded OTP flow, auth rate limit/challenge | X01/02 |
| Too much editorial friction | Medium; time manual publication, add minimum admin UX only if measured | X06 |
| Unstaffed support/privacy process | High before launch; identify accountable owner, approved policy and restore/deletion drill | X07/public |

Release criteria: mock browse/save/collections/quiz paths verified; no critical access/content/reference/recovery failure in relevant tests; approved representative real content, reviewed critical facts and rights; both quiz result types and no-match tested by real users; RU/EN accessibility and error recovery; account/guest transfer and deletion validated; measured performance and budget acceptable; support, backups and incident ownership defined. Numerical targets and sample sizes in 05 are provisional and cannot be represented as passed. No mandatory AI work for release. If real content/rights missing, local/mock development can continue, public launch cannot.

## Self-review

- Simpler alternatives considered: static-only/local-only, anonymous auth, CMS and separate DB/auth/media, filter-only quiz. Relational core chosen for current references and cloud library, not future intelligence. Guest-local is reversible and consciously trades durability for speed; no duplicate live catalog. If actual scope drops cross-device sync, re-evaluate cloud auth before implementing slice 6.
- Route assembly/routing, universal rule system, future schema extensions, realtime/queues/Redis/agents/AI keys removed. DB publication and owner checks necessary for current content. No unused packages/directories now.
- Potential tension: request-time public catalog versus image-heavy SEO/performance. Chosen uncached first for freshness and correctness, explicit measured caching only if needed. Stable slugs and metadata independent of login. No claims of actual search ranking.
- Potential tension: user saves vs changing catalog. Stable IDs, withdrawal tombstones, explicit version notice, active trip snapshot; no silent mutation of author original. Full version system not required.
- Potential tension: quiz recommendation vs feasibility. Match only known constraints, never construct route, no current-date verification claim, no-match and caveats. Existing-route interpretation explicitly provisional product assumption.
- Design is sufficient to start Setup and first slice, not verified for public release. No software, actual migration, accounts, deployment, tests or benchmarks created. All user-facing choices not explicitly fixed (navigation, storage, email OTP, ranking, caps, region, thresholds, sharing form, one active trip) labeled working defaults or validation gates.

## Mechanical checks

Parsed 425 contiguous IDs D001–D425; 301 original message locators; 17 product Markdown files. Input archive SHA-256: `02815dd9581fa9f32a0a7f6817642a5d27233f23960d1884ca043e3070069fe9`. The original design reported trace rows with recorded statuses and grouped scope language, not per-ID approvals. The combined repository uses the register and index as described above.
