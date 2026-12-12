# 01 — Product Vision & Business

Working specification. References: D001–D039, D073–D094, D373–D397, D416–D429. See [Audit](../history/consolidation-audit.md) and the [individual register](../decisions/product-register.md) for source provenance.

## Problem and value proposition

Travelers must choose among places and guides and determine whether advice fits their time, interests, budget and logistics. Hinki aims to turn trusted local expertise into useful travel decisions before and during a journey. A suitable result could be a place, a collection, an authored route or, in Phase 2, a personalized plan. The value of this approach remains a product hypothesis.

Phase 1 tests whether a free, trusted catalog, useful personal collections and a simple quiz help travelers reach decisions faster and with less effort. Phase 2 tests whether paid AI adds sufficient incremental value over that same content and deterministic quiz. Neither the expert's popularity nor generation count validates these hypotheses.

## Positioning and audience

- Georgia first. Russian-speaking tourists are the primary segment, followed by English-speaking tourists. Residents and expats are secondary; Georgian-speaking locals are not the initial priority.
- Jobs to be done: discover a suitable experience, choose among options, organize a trip and adapt recommendations to actual circumstances. Standalone lifestyle discovery is outside V1, but travel recommendations can serve residents.
- Hinki is an independent brand. Olya is the first expert and prospective partner; additional experts may follow. The user intends a long-term equal partnership, but Olya's agreement, roles, rights and equity have not been established. Her approximate audience size of 40,000 is a user-provided figure, not independently verified.
- UI: Russian and English. The localization of future AI assistance belongs to Phase 2 planning. The agreed initial author knowledge base is Russian-language (D085), with automatic language adaptation of recommendations deferred to Phase 2 (D086). Phase 1 uses non-AI localized content. Preserve original expertise; D416 requires English project-facing work, not translation of original source content or localized product strings. Initial testing targets Russian speakers. Other languages later. Project-facing work is English (D416).

## Product strategy

### Phase 1 — Free Travel Discovery

The independently useful, non-AI product offers approved places, published authored routes, saves, personal collections, deterministic quiz matching and compatible non-AI features. The basic authored route collection remains permanently free (D419). Phase 1 delivery and release proceed independently of future research.

### Phase 2 — Digital Local Guide

Apply trusted local expertise to individual traveler needs before and during a trip (D426). Potential capabilities include personalized discovery and recommendations, selecting and adapting authored routes, generating new travel plans, and answering practical questions or adjusting plans as circumstances change. Single-day and multi-day planning are both eligible for investigation (D427). The first release scope depends on evidence. The existing Phase 1 Curated Route keeps its current meaning.

Customer Intelligence, Knowledge Engineer, Expert Knowledge Base, Travel Intelligence and Evaluation are logical responsibilities under investigation. Their implementation and how they are grouped remain open.

### Phase 3 — Autonomous Digital Travel Agency

The confirmed long-term direction is to extend guidance into service execution (D429). Possible capabilities include discovering and comparing services, referrals and affiliates, supplier partnerships, booking integrations, reservation and transaction management, and progressively more autonomous coordination within explicit user authorization. Odessia is a conceptual inspiration. Phase 3 is deferred.

Possible revenue includes commissions, referral revenue, service fees and combinations with paid guidance. The business model, partners and integrations remain open. Expansion beyond Georgia and venture funding remain strategic options. Any change to D419–D421 requires a separate decision. Future work must address commercial agreements, transaction authorization, consumer protection, cancellations and refunds, operating responsibilities, recommendation integrity, privacy and applicable law.

## Commercial direction

Episodic, trip-oriented services are preferred (D428). The working offering concepts are:

| Offering | Intended value |
|---|---|
| Explore | Free expert content, discovery, collections and deterministic matching. |
| Personal | Proposed paid solution to a bounded travel planning or discovery task. |
| Guide | Proposed paid, context-aware assistance across a journey, with pricing preferably linked to trip duration. |

Both paid concepts can serve single-day and multi-day journeys. Transparent duration pricing, upgrade credit, extensions, pre-trip planning and continued access to saved results after assistance ends are candidates for validation. Exact prices and formulas, package boundaries, entitlements, service limits, refunds, willingness to pay and unit economics remain open. Commercial user-facing AI remains paid (D420), with selective complimentary validation access (D421).

## Channels

Mobile-first Web App as the primary visual interface is a proposed implementation direction (D065), reinforced by the accepted development sequence; exact platform design is open. Olya's social channels can link to published content in Phase 1. Social agent conversations and contextual deep links to AI results are Phase 2 or later; Telegram Mini App remains optional. Channel-independent core and state are architectural hypotheses (D070/D082); implementation is open. Prioritize integrations based on research, platform capabilities and cost. Facebook Messenger, TikTok, WhatsApp and AI platforms are possibilities, not availability commitments. X and secondary regional platforms were proposed for exclusion from initial launch (D072), not permanently rejected. Independent Hinki social accounts and detailed GTM/channel strategy are deferred until prototype testing.

## Cross-cutting principles

Prioritize successful travel outcomes, user value and economic efficiency. Preserve expert grounding and provenance, experience-first and result-oriented recommendations, and reuse of curated content where it best fits the traveler. For future AI work, retain hybrid deterministic and AI execution, application-controlled state, typed contracts and validated operations, protection of authored and saved content, explicit uncertainty and recovery on failure. Favor evaluation-driven development, minimum effective complexity and reuse of mature technology.

Phase 2 research candidates include expert-first hybrid knowledge, an explicit trust policy for externally verified non-catalog entities, trip-centric modeling and a shared planning model across durations, task-first and result-first UX, Knowledge Engineer workflows, Case-Based Reasoning and Travel Genome, and choices for retrieval, models, routing, optimization, orchestration and evaluation. D020 still governs recommendation sources pending a separate decision. The Phase 1 architecture and ADRs continue to govern the current app. Reuse the established stack where it fits future validated requirements.

See [Analytics](analytics.md), [Research](research.md) and the [research and validation roadmap](roadmap.md#future-phase-research-and-validation).
