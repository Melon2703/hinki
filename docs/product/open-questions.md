# 10 — Open Questions, Reconciliation & Deferred Scope

Version 0.4.0. Phase 1 is the only active implementation scope. The questions below are decision points, not feature requirements. The technical agent resolves technical choices autonomously (D418); ask the owner only for material business/product uncertainties that cannot reasonably be resolved or made reversible.

## Phase 1 — Active questions and validation gates

Technical Design v0.2.0 already provides a design disposition for every question below: see [O-question mapping](../technical/evidence-audit.md#active-open-questions-disposition-p10). Do not repeat technical selection merely because the original question is recorded here. Design-resolved does not mean experimentally verified; the remaining business, editorial, UX and test gates are still open.

| ID | Question | Required outcome |
|---|---|---|
| O02 | Minimal supporting stack around Next.js and Vercel | Selected in T-01/T-02/T-05; verify exact versions and compatibility in X01 |
| O03 | Minimal place, route, collection and quiz schemas | Stable references, attribution, ownership, known/unknown facts; no future AI contracts |
| O04 | Representative mock content and tests | Small valid fixture set; both quiz result types, no-match and error cases |
| O05 | Deterministic matching | T-06 selects pure deterministic matching; validate provisional ranking, constraints and coverage in X03 |
| O06 | Meaning of complete quiz route | Default working interpretation: select an existing complete authored route; whether deterministic itinerary assembly is needed remains open and is not a dependency |
| O07 | Quiz questions, criteria and result selection | Match actual catalog; determine when to return places versus a route; avoid over-questioning |
| O09 | Shared card/detail navigation and animations | Prototype accessible gestures and views; preserve route order; use simple fallbacks |
| O11 | Adaptive Home and catalog organization | Discover routes, places, quiz and library without unnecessary dashboard or complex feed |
| O12 | Manual Active Trip and saved-item behavior | Confirm sequencing, ownership, completion/deletion and recovery; no AI replanning |
| O13 | Quiz/history persistence | Store only meaningful state where useful; no AI session/version model |
| O14 | Guest data, account, sync and migration | Design selected in T-04; validate X02/X07, protect existing saves |
| O15 | Collection and save/share behavior | Exact limits and UX, ownership and visibility; no silent overwrite |
| O16 | Accessibility, motion, localization | RU/EN display strategy and non-AI editorial translation; no AI translation pipeline |
| O17 | Olya partnership and content rights | Roles, agreement, publication rights and accountability remain unconfirmed |
| O18 | Real content and pilot coverage | Approve small representative catalog and suitable quiz criteria |
| O20 | External factual sources | Only needed current features; verify accuracy, terms, cost, freshness and fallback |
| O21 | Privacy, consent, retention, deletion, security | Minimum data; real guest/account rights and access enforcement |
| O22 | Support and feedback | Define realistic contact and process; do not promise personal expert response without capacity |
| O23 | Success criteria and launch gates | Browse/quiz usefulness, saves, quality, costs, reliability and actual user evidence |
| O24 | Research instruments | Interviews, survey, quiz vs direct browse tests; methodology and thresholds open |
| O25 | Distribution and public links | Public content discoverability is recommended; marketing and complex channel integrations later |

O01 (original transcript reconciliation) was completed in v0.3.0 for the numbered Grilling register. See [Audit](../history/consolidation-audit.md) for limitations. Historical open questions remain available in v0.3.0 and the separately retained Phase 2 specification; they do not authorize current implementation.

## Current reconciliation

| Tension | Resolution |
|---|---|
| Free V1 vs paid AI | Free basic authored routes permanently; first phase free, no runtime AI. Commercial AI paid later, selective free tests only. |
| Agent-first vs public catalog | Browse-first or quiz entry in Phase 1; exact hierarchy open. Agent-first experience deferred, not discarded. |
| AI personalization vs quiz | Quiz uses ordinary program logic over approved content. No free-text AI, embeddings or generated itinerary requirement. |
| Future Harness vs speed now | No Harness or AI-specific scaffolding now. Stable content references and clean ordinary code are sufficient. |
| Closed catalog vs external facts | Enrich or validate approved places; do not add arbitrary recommendations. Unknown is not verified. |
| Saved vs working result | Preserve deliberate saves, author originals and manual progress; changes require authorized actions. |
| Shared route and place UX | Use common navigation, with route order and logistics visible as appropriate. |
| Research vs implementation | Research runs alongside non-AI vertical slices; no AI research dependency. |

## Other deferred scope

Multi-day routes, standalone lifestyle discovery, full concierge, digital agency, travel bookings/payments, automated GPS/monitoring, live background replanning, built-in maps, full offline, social/public collections as a social network, gamification, mascot, additional languages/markets, complex versioning and large admin/evaluation/analytics platforms remain deferred. Do not confuse Phase 2 AI billing with travel booking payments. Simple sharing and public authored content are compatible with Phase 1.

Deferred requirements from this document are preserved in [Phase 2 — open-questions](../deferred/phase-2/open-questions.md). Not part of current scope.
