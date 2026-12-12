# Hinki documentation map

Product baseline v0.4.0 EN · Technical Design v0.2.0 · Repository Consolidation 1.0 (2026-12-02). See [root README](../README.md) for current stage and [AGENTS.md](../AGENTS.md) for coding rules.

## Authority and reading strategy

Product defines intended behavior; UX defines interaction; technical design and ADRs define chosen implementation; domain glossary is derived terminology; code/schema will show actual implementation; tests and executed results show verified properties. Historical decisions and deferred material are not current instructions. D417–D425 govern the current scope and access policies. D426–D429 govern future-phase strategy. See the [decision index](decisions/product-index.md) for applicability. D416 governs language. Resolve mismatches explicitly rather than silently changing product behavior. Accepted technical decisions are design choices, not measured success; Provisional choices are reversible defaults; Requires Validation identifies unresolved tests or business dependencies; Deferred means no implementation; Superseded means the old instruction is no longer active. Do not read every document for each task.

## Product file IDs (stable P01–P15)

The shorthand Pxx used by technical documents refers to this map (not later source-message locators P01–P03 in the historical register). P1-nn are Phase 1 acceptance cases; Dnnn are product decisions; Onn are open questions; T-xx are technical ADRs; Xnn are experiments; Snn are technical evidence references. Numbers in original document titles are retained for historical traceability.

| ID | Current file | Purpose |
|---|---|---|
| P01 | [vision](product/vision.md) | Three-phase strategy, audience and commercial direction |
| P02 | [specification](product/specification.md) | Active behavior and scope |
| P03 | [ux](product/ux.md) | Mobile UX and navigation |
| P04 | [knowledge](product/knowledge.md) | Content semantics and provenance |
| P05 | [quiz-matching](product/quiz-matching.md) | Deterministic matching requirements (formerly combined Harness document) |
| P06 | [evaluation](product/evaluation.md) | Acceptance cases and quality |
| P07 | [analytics](product/analytics.md) | Phase 1 outcomes and privacy |
| P08 | [research](product/research.md) | Audience and pilot validation |
| P09 | [roadmap](product/roadmap.md) | Phase 1 delivery and future research sequence |
| P10 | [open-questions](product/open-questions.md) | Open questions and technical disposition |
| P11 | [product-index](decisions/product-index.md) | Thematic applicability / supersession |
| P12 | [consolidation-audit](history/consolidation-audit.md) | Historical source audit |
| P13 | [route-source](history/route-source.md) | Historical itinerary example |
| P14 | [product-register](decisions/product-register.md) | All D001–D429 and source statuses |
| P15 | [source-locators](history/source-locators.md) | Source-message locators |

## Technical v0.2.0 (stable original document numbers)

| Original number | Current file | Purpose |
|---|---|---|
| 01 | [architecture](technical/architecture.md) | Selected stack, topology, rendering |
| 02 | [content-data](technical/content-data.md) | Content schema, publication, persistence and ownership |
| 03 | [product-quiz](technical/product-quiz.md) | UX defaults and deterministic quiz |
| 04 | [operations](technical/operations.md) | Security, privacy, environments and operations |
| 05 | [quality-delivery](technical/quality-delivery.md) | Tests, X gates, slices and repository workflow |
| 06 | [adrs](technical/adrs.md) | T-01–T-10 and superseded technical design |
| 07 | [evidence-audit](technical/evidence-audit.md) | Source register, O-question disposition and release risks |

## Task-oriented context

| Task | Start here |
|---|---|
| Setup, dependencies, CI | [Architecture](technical/architecture.md), [delivery](technical/quality-delivery.md), [ADRs](technical/adrs.md) |
| Browse, route/place pages | [Product](product/specification.md), [UX](product/ux.md), [domain](domain.md), [content/data](technical/content-data.md) |
| Design tokens, shared components, Code Connect | [Design system](technical/design-system.md) |
| Library, identity, ownership | [Product](product/specification.md), [content/data](technical/content-data.md), [operations](technical/operations.md), [ADRs](technical/adrs.md) |
| Quiz | [Product](product/specification.md), [matching](product/quiz-matching.md), [technical quiz](technical/product-quiz.md), [evaluation](product/evaluation.md) |
| Publishing or data changes | [Knowledge](product/knowledge.md), [content/data](technical/content-data.md), [operations](technical/operations.md) |
| Mobile performance | [Final web acceptance](work/mobile-web-acceptance.md), [Baseline and real-device protocol](work/mobile-performance-baseline.md), [press feedback contract](work/press-feedback.md) |
| PWA installation and offline behavior | [Stage 07 handoff](work/pwa.md) |
| Pilot / readiness | [Research](product/research.md), [analytics](product/analytics.md), [delivery](technical/quality-delivery.md), [evidence audit](technical/evidence-audit.md) |
| Requirement provenance | [Product index](decisions/product-index.md), [register](decisions/product-register.md); [history audit](history/consolidation-audit.md) if necessary |

## Deferred and historical material

- [Phase 2 archive](deferred/phase-2/README.md) preserves former AI sections including the full deferred Harness. Read only for explicit Phase 2 planning or provenance, never as Phase 1 scope.
- [Historical audit](history/consolidation-audit.md), [source locators](history/source-locators.md) and [route example](history/route-source.md) are evidence, not current implementation plans.
- The technical design originally listed `decision-trace.tsv`, absent from the supplied archive. Use the product register for individual recorded decisions, thematic index for applicability and the technical evidence audit for design mappings. They do not constitute a fresh per-ID technical ratification.
- [Repository consolidation record](history/repository-consolidation.md) records moves, assumptions and mechanical checks.
