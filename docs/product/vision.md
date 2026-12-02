# 01 — Product Vision & Business

Working specification. References: D001–D039, D073–D094, D373–D397, D416–D425. See [Audit](../history/consolidation-audit.md) and the [individual register](../decisions/product-register.md) for source provenance.

## Problem and value proposition

Travelers must choose among places and guides and determine whether advice fits their time, interests, budget and logistics. Hinki aims to convert trusted local expertise into a suitable result: a place, collection or single-day itinerary. This is a hypothesis, not a verified market fact.

Phase 1 tests whether a free, trusted catalog, useful personal collections and a simple quiz help travelers reach decisions faster and with less effort. Phase 2 tests whether paid AI adds sufficient incremental value over that same content and deterministic quiz. Neither the expert's popularity nor generation count validates these hypotheses.

## Positioning and audience

- Georgia first. Russian-speaking tourists are the primary segment, followed by English-speaking tourists. Residents and expats are secondary; Georgian-speaking locals are not the initial priority.
- Jobs to be done: discover a suitable experience, choose among options, organize a trip and adapt recommendations to actual circumstances. Standalone lifestyle discovery is outside V1, but travel recommendations can serve residents.
- Hinki is an independent brand. Olya is the first expert and prospective partner; additional experts may follow. The user intends a long-term equal partnership, but Olya's agreement, roles, rights and equity have not been established. Her approximate audience size of 40,000 is a user-provided figure, not independently verified.
- UI: Russian and English. Agent localization is a Phase 2 requirement. The agreed initial author knowledge base is Russian-language (D085), with automatic language adaptation of recommendations deferred to Phase 2 (D086). Phase 1 uses non-AI localized content. Preserve original expertise; D416 requires English project-facing work, not translation of original source content or localized product strings. Initial testing targets Russian speakers. Other languages later. Project-facing work is English (D416).

## Commercial model and product phases (D419–D425)

Phase 1 is the free, independently useful travel product: a basic collection of Olya's ready-made routes is permanently free, users can browse the list of places, save places into personal collections, and obtain a suitable set of places or a complete ready-made route using a non-AI quiz. Preserve compatible non-AI product functionality. No runtime AI or paid-AI implementation in this phase.

Phase 2 introduces paid AI: personalized recommendations, contextual agent, intelligent adaptation/generation and other user-facing AI functionality. AI has no permanent free public tier; selective complimentary testing is allowed when that phase starts. Exact pricing, limits, billing model and release gate are undecided. Free core content must remain free; do not degrade it into a teaser. Optional future paid non-AI offerings have not been decided.

Future direction: regional AI Travel Assistant/Concierge, then digital travel agency, potentially expanding into other markets. Venture funding is a possibility, not a commitment. Exclusive expertise, partner offers/affiliate and agency services remain possible later; they are not Phase 1 tasks. Multi-day planning, standalone lifestyle discovery and full concierge remain deferred.

## Channels

Mobile-first Web App as the primary visual interface is a proposed implementation direction (D065), reinforced by the accepted development sequence; exact platform design is open. Olya's social channels can link to published content in Phase 1. Social agent conversations and contextual deep links to AI results are Phase 2 or later; Telegram Mini App remains optional. Channel-independent core and state are architectural hypotheses (D070/D082); implementation is open. Prioritize integrations based on research, platform capabilities and cost. Facebook Messenger, TikTok, WhatsApp and AI platforms are possibilities, not availability commitments. X and secondary regional platforms were proposed for exclusion from initial launch (D072), not permanently rejected. Independent Hinki social accounts and detailed GTM/channel strategy are deferred until prototype testing.

## Cross-cutting principles

Expert-first; Experience-first; Adaptive Simplicity; Result-first Interaction; Agent-first UX and Harness-based Architecture (Phase 2); Knowledge-driven System; Minimum Effective Complexity; Eval-driven Development; Research-informed Development.

Measure success through user value and economic efficiency, not feature count. See [Analytics](analytics.md) and [Research](research.md).
