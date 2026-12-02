# Phase 2 — Product Specification

Status: deferred; not authorized for implementation, scaffolding or detailed technical research in Phase 1. Historical content from product baseline v0.4.0 (02-product.md, P02); reassess at explicit Phase 2 kickoff. See [active counterpart](../../product/specification.md) and [Phase 2 index](README.md).

## Phase 2 — Retained AI product specification (deferred)

> **Scope gate (D419–D425):** Phase 1 is the free, non-AI travel product. Phase 2 is the paid AI extension. No AI runtime, integration, Harness implementation, AI-specific infrastructure or AI experiments are Phase 1 deliverables. Historical AI requirements below are retained for Phase 2, not implementation instructions for Phase 1.

## Recommendation scenarios

Future AI cycle: Generate → Refine → Use. Users can share results and open external navigation. Collections can become routes, including routes from saved places (D014, D040–D043, D051).

Common entry point with automatic intent detection (D013, D015–D016); guided flow and Surprise Me are optional explicit alternatives. Automatic selection of the final result type and clarification of that type under material ambiguity remain preliminary (D152–D153). Support requests for specific places, exploratory collections, delegated trips, implicit practical goals, adaptation of curated routes, routes from selected/saved places, guided interaction and delegated discovery. Exploration may include both places and routes (preliminary). Clarify scope only when consequentially ambiguous.

- Intent-based Result Size: typically one best result for delegated decisions, a collection for exploration, and additional nonduplicate results on request. Changed preferences trigger reconsideration, not just append. Three to five places or one route are testable defaults, not limits.
- Experience-first: a single place may constitute a complete trip. Do not maximize stop count or fill time for its own sake.
- Closed recommendation base: only places approved by Olya (or future approved experts). External facts enrich but do not automatically expand the catalog. When no adequate result exists, explain honestly and record the knowledge gap. Offer access to Olya's personal recommendation (D23) as a product direction; the user originally suggested notifying the traveler and arranging personal follow-up. Channel, capacity and SLA remain open (D25); do not promise follow-up until a viable process exists. Alternatives must still come from the approved catalog.
- Curated-first: match a suitable original, adapt within author intent, otherwise create a new route from approved places. Do not choose a worse curated route merely because of its origin. Preserve the original; distinguish original, adapted and generated routes. Material changes to the concept constitute a new Hinki route, not an author-endorsed route.
- Clarification is iterative. Search can start before all answers are known; clarify priorities based on actual candidates. Never relax mandatory user constraints without consent or bypass verified safety/feasibility restrictions. Unknown is not satisfied.
- Do not impose numeric preference weights or match percentages on users. Minor trade-offs may be explained concisely; clarify meaningful conflicts. Situational preferences must not automatically overwrite long-term profile settings.

### Future AI session and trip behavior

Logical model, not a database schema:

| Entity | Purpose |
|---|---|
| Place | Reference to an approved location |
| Result | Collection or route, with personalized presentation |
| Travel Session | Intent, clarification state, results and refinements |
| Saved item | Deliberately saved place, collection or route |
| Active Trip | Route execution and progress |
| User / Guest | Identity, permitted data and preferences |

A Travel Session begins on the first meaningful interaction: a submitted request, first answered guided question or launched Surprise Me. Opening a new request, typing without submitting and opening guided flow without answering do not create history. Meaningful unfinished sessions appear in Recents; parallel sessions are supported. Resuming restores the relevant state, not necessarily a full chat screen.

Refinement must not automatically overwrite saved results. Users may explicitly update a saved result or save a new variant. Full version management is outside V1; provide Undo for the last reversible change. Explicit changes to saved items must target the correct authorized item. Users can remove saved items (D052). Removing a bookmark is not deleting a place from the knowledge base (editorial clarification). Session deletion, retention, sync, confirmation and time limits remain open.

Active Trip starts explicitly, supports manual visit marking and completion. By default, refinements affect the remaining route and preserve prior visits/progress. Ask for current location, time or conditions when necessary. No automatic GPS or live replanning. Concurrent active-trip policy is undecided.

### Future AI access and personalization

Free core remains available to guests (D054–D055). Commercial AI access is paid (D420); selective complimentary testing is allowed (D421). Offer progressive authorization; account-dependent features such as cross-device sync require separate definition. The previous no-login recommendation-generation rule does not override paid AI access control; exact identity and purchase flow remain open. Preserve guest data after sign-in (D059). Seamless external-platform authentication where safely supported is an accepted goal (D056); unified Hinki identity and multiple external-account linking are proposals (D057–D058), not settled mechanisms. A social link does not automatically identify the visitor.

Current travel context takes priority. Optional Travel Profile: interests, preferences and travel style, with editing/deletion. Behavioral signals support lightweight personalization with appropriate consent or legal basis, not full adaptive profiling. Current intent overrides historical preferences but not mandatory safety constraints. Retention and legal basis require further work.

### Retained behavioral acceptance candidates

- Inability to satisfy a request never produces invented places or routes.
- On failure, retain input, meaningful session state, last valid result and trip progress. A temporary unsent draft is not a Recents entry.
- Resuming the same context does not repeat answered questions; answers can be edited.
- Reversible changes support the agreed Undo; irreversible or unclear operations require confirmation or clarification.
- Feedback is optional and accessible to guests where identification is unnecessary. Profile hosts feedback, bug reports and suggestions, not a global tab.

See [UX](ux.md) and [Evaluation](evaluation.md).

All AI-dependent behaviors above are Phase 2, not current implementation requirements. Free non-AI equivalents remain in Phase 1 where applicable. Pricing, payment provider, entitlements and integration architecture are Phase 2 work.
