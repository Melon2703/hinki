# 06 — Architecture Decision Records and supersession

All decisions apply exclusively to Phase 1. Status is design status, not implementation evidence. Source references resolve in 07. No ADR authorizes changes to product scope.

## T-01 — One Next.js application on Vercel
- **Status:** Accepted. **Context/requirements:** D417–418, D422–425, P09; fast mobile-first product, small team, simple deployment.
- **Decision:** App Router, Node 24, patched 16.x LTS, one feature-oriented application, pnpm, strict TypeScript.
- **Alternatives:** SPA, separate API service, monorepo, Edge-first runtime. They add delivery/integration complexity without current requirement.
- **Rationale/trade-offs:** RSC public content, straightforward private actions, known hosting; Next runtime conventions and Vercel cost coupling. Ordinary TS and SQL remain portable.
- **Consequences/risks:** Avoid experimental APIs, filesystem persistence and platform-specific wrappers. Exact peer compatibility not tested.
- **Validation:** X01, X05; [S01–03,S05,S07]. Revisit only if measured constraints.

## T-02 — Supabase relational core, no separate CMS or ORM
- **Status:** Accepted. **Context/requirements:** D422–423, O02/O03/O14; references, owner constraints and photos.
- **Decision:** One Supabase Postgres database with SQL migrations, generated types, Supabase client and narrowly scoped transactions/RPC; Auth and Storage as actual slices require.
- **Alternatives:** Static files + independent user DB, Firebase document model, Neon plus separate auth and storage, headless CMS. Static-only wins on initial setup but complicates reference integrity and cloud library; document stores denormalize relationships; composable stack and CMS add vendors and ops.
- **Rationale/trade-offs:** FK/unique constraints and transactions fit routes/collections; combined services reduce integrations. Cost, RLS discipline and provider Auth migration are real burdens.
- **Consequences/risks:** Public DB read is an availability dependency; small local Docker footprint required. Do not create speculative data structures. SQL export makes data portability credible but not free.
- **Validation:** X01/06/07, local seed+policy tests; [S09–11,S17].

## T-03 — Editorial publication and stable content identity
- **Status:** Accepted; real workflow Requires Validation. **Context/requirements:** D004,D019,D422,D419, P04, O03/O17/O18/O20.
- **Decision:** Stable UUID/slug, normalized place/route references, ordered auxiliary stops, explicit draft/published/withdrawn, private source records, human RU/EN editorial review. Validated manual import and publish transaction, no CMS or external fact service initially.
- **Alternatives:** Full CMS, hand-editing production SQL, public Git-only assets. CMS may help frequent nontechnical editing later; raw edits risk errors; public Git may expose rights-restricted originals.
- **Rationale/trade-offs:** Simple editorial loop, preserves originals and known/unknown status. Developer needed for publication; actual expert workload uncertain.
- **Consequences/risks:** Withdrawals coordinated, images separate, active trips preserve snapshot; rights and approval external blockers.
- **Validation:** X06, P1-02/12; P04/P13, [S10–11,S17].

## T-04 — Guest local library, optional authenticated cloud persistence
- **Status:** Provisional; Requires Validation X02. **Context/requirements:** D054–59,D423, O14/15; no login wall, preserve data on sign-in.
- **Decision:** Browser localStorage for guest, account via email OTP and Supabase SSR from slice 6, explicit idempotent merge, no implicit account copying on logout.
- **Alternatives:** Anonymous Auth on first save (server durable but browser credentials still needed and anonymous account spam/identity conflict), mandatory login (violates guest goal), local-only (no sync/recovery).
- **Rationale/trade-offs:** Quick slice and no server auth cost for guest; two ordinary persistence paths and import edge cases. Cannot guarantee guest durability across storage loss or devices. Cloud sync optional and usable.
- **Consequences/risks:** Existing-account merge and multi-tab behavior must be tested, no silent deletion. If X02 fails, evaluate anonymous auth explicitly rather than build both cloud guest strategies.
- **Validation:** P1-03/09/10, X02/07; [S06,S08–10].

## T-05 — Public server-rendered catalog, private client islands
- **Status:** Accepted. **Context/requirements:** P03, D422, O09/O11/O16/O25.
- **Decision:** Locale routes and public HTML, request-time reads initially; private status separate, native scroll snap/CSS, Tailwind and next-intl, no UI/state/animation framework beyond actual need.
- **Alternatives:** SPA, global store, static rebuild-only, immediate complex caching. SPA weakens direct discovery, global store unnecessary; static catalog harder to withdraw urgently; caching needs measured benefit and isolation.
- **Rationale/trade-offs:** Shareable route/place pages and small interactive islands; more request-time DB calls initially. Explicit public-only cache later if necessary.
- **Consequences/risks:** Locale/Auth proxy interaction, cache leakage, withdrawal delay; no shared private cache.
- **Validation:** X01/05/08, P1-01/11; [S04–07,S18].

- **Fixture implementation:** Prerender locale entry, lists and the Saved shell. Use Next.js browser route reuse for five minutes for public fixture screens with query-dependent URLs. The data changes with a build and contains no remote or private reads. Review the client cache policy before introducing a personalized server route or live publication.

## T-06 — Pure deterministic quiz and original route selection
- **Status:** Accepted on method; question policy, scoring and caps Provisional. **Context/requirements:** D424–425, O05–07, P02/P05. Complete route means existing authored route as working product interpretation.
- **Decision:** Explicit result type; typed answers, strict eligibility filters, interest overlap count and stable tie-break; one original route or up to five places. When no standard match exists, show one published alternative with explicit discrepancies.
- **Alternatives:** Filter-only (baseline to compare), weighted scoring/rules engine, route solver, automated result-type choice. Added sophistication requires evidence; novel assembly out of active scope.
- **Rationale/trade-offs:** Predictable, testable, fast; relies on catalog coverage/taxonomy, equal-score ordering not evidence of quality.
- **Consequences/risks:** Unknown critical fact fails; no actual date feasibility promise; content gaps surfaced not fabricated. Revisit only based on expert and user evidence.
- **Validation:** X03/04, P1-04–08; P02/P04/P05.

## T-07 — Explicit owner mutations and no automatic overwrite
- **Status:** Accepted. **Context/requirements:** D423, P02/P03, O12–15; preserve catalog, saves and progress.
- **Decision:** Desired-state saves with unique keys, atomic multi-row collection writes, revision conflicts, bounded idempotent import, separate active trip snapshot when implemented; no Event Sourcing, realtime sync or session infrastructure.
- **Alternatives:** Blind toggle, whole-library replacement, event log/realtime CRDT. First two can lose data, latter overkill.
- **Rationale/trade-offs:** DB protects invariants, minimal explicit transaction logic; users resolve stale edits, no live multi-device merge.
- **Consequences/risks:** RLS on all exposed joins, validated direct API, unavailable-item handling.
- **Validation:** X02/07, P1-03/08–10/14; [S05,S09–10].

## T-08 — Approved media and external navigation links only
- **Status:** Accepted. **Context/requirements:** P02/P04, O20; show photo-based cards and open external navigation.
- **Decision:** Local mock images then Supabase Storage approved derivatives + next/image; Google Maps URLs from verified location, no map/routing API or automated enrichment.
- **Alternatives:** Separate CDN, maps SDK, external live data services, unbounded remote images. Add only on measured user need.
- **Rationale/trade-offs:** No mapping key/cost, no itinerary verification promise; user leaves app for navigation; editorial fact checks necessary.
- **Consequences/risks:** Rights, bandwidth, stale facts and third-party availability; preserve author caveats and source.
- **Validation:** X05/06, P1-02/12; [S11–12,S18–19].

## T-09 — Lean quality, analytics and operation
- **Status:** Accepted; thresholds/retention Requires Validation. **Context/requirements:** P06–P09, O21–24; ordinary correctness, usefulness and cost.
- **Decision:** Vitest, Playwright, SQL integration, CI, provider logs, bounded consented first-party events before pilot, manual analysis; no independent analytics/test platform or background workers.
- **Alternatives:** Managed product analytics SaaS (convenient but additional vendor/privacy), logs-only forever (insufficient funnel), dedicated testing platform (no current need).
- **Rationale/trade-offs:** Small implementation and data control; manual analysis and maintenance. Budget and restore drill, no fixed SLA.
- **Consequences/risks:** Validate event definitions and legal basis; avoid raw content/credentials, no false evidence of successful travel.
- **Validation:** P1-01–14, X01–08, release gates; [S13–17,S20].

## T-10 — Phase 1 boundary and staged delivery
- **Status:** Accepted (owner requirement). **Context/requirements:** D419–425, P09, AGENTS.md.
- **Decision:** Entirely non-AI runtime, browse/save first, collections/identity second, quiz third, integrated product and validation. No model providers/SDKs, Harness, agent UI, embeddings, AI billing, AI-specific tables, prompts, AI evals, feature flags, future adapters or AI experiments. Do not reserve abstractions solely for Phase 2.
- **Alternatives:** Keep dormant old architecture, parallel AI research, AI-first sequence. Rejected by explicit owner instruction, not technical tradeoff.
- **Rationale/trade-offs:** Deliver standalone free value quickly; future architecture may change. Stable identifiers and standard modular code are sufficient current requirements.
- **Consequences/risks:** Old technical artifacts historical only. Future Phase 2 technical selection requires explicit kickoff and new evidence.
- **Validation:** P1-13 scope audit each slice; product D425 and P09.

## Old technical design v0.1.0 disposition

Old identifiers below are historical, not reused. Supersession applies even if old status was Accepted.

| Old ADR | Disposition in v0.2.0 |
|---|---|
| ADR-01 Next/Vercel | Retained narrowed in T-01 |
| ADR-02 UI/state | Superseded T-05: public catalog and ordinary state |
| ADR-03 typed contracts | Superseded T-06/07: only current product contracts |
| ADR-04 Postgres | Retained T-02; remove AI/session schemas |
| ADR-05 guest/session lifecycle | Superseded T-04/07; no AI session lifecycle |
| ADR-06 Harness/model adapter | Deferred entirely; no scaffold T-10 |
| ADR-07 hybrid knowledge | Superseded T-03 minimal content; knowledge extensions deferred |
| ADR-08 retrieval | Superseded T-06 deterministic quiz, semantic retrieval deferred |
| ADR-09 route scheduling | Deferred; original route matching only T-06 |
| ADR-10 external fact/routing adapters | Superseded T-08; links/manual verification |
| ADR-11 request/budget control | Superseded T-01/09 ordinary request bounds/cost |
| ADR-12 telemetry | Superseded T-09 product-only events |
| ADR-13 evals | Superseded T-09 deterministic tests, no AI evals |
| ADR-14 repository | Retained simplified T-01/10, no future folders |
| ADR-15 privacy/readiness | Retained narrowed T-04/07/09 |

Previous conversation suggestion of subscription-backed development inference is irrelevant to Phase 1 application and is not an implementation task. AI-assisted coding tools remain allowed outside product runtime.
