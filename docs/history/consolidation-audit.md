# 12 — Consolidation Audit

Version 0.4.0 · 2026-12-02. Historical source audit (v0.3.0) retained below. Original Decision Log source reconciliation completed against the supplied conversation export. This is a working specification audit, not an independent validation of product demand or implementation readiness.

## Current revision audit (v0.4.0)

D417–D425 are derived from three directly visible later user messages, indexed as P01–P03 in [Source Locators](source-locators.md). They are not part of the earlier JSON export. No new message UUIDs were invented.

- Re-scoped all active requirements to a free non-AI Phase 1: authored route and place browsing, personal collections, deterministic quiz matching.
- Preserved the historical AI concepts as explicitly deferred Phase 2 material; commercial AI paid with selective complimentary testing. No AI implementation, infrastructure, model research or billing as part of Phase 1.
- Updated project instructions, roadmap, testing, analytics, knowledge and UX, open questions and decision applicability; kept historical recorded statuses unchanged.
- Next.js and initial Vercel hosting are owner constraints; remaining stack selection delegated.
- Editorial assumptions: quiz selects a complete existing authored route rather than assembling a novel one; exact quiz logic, entry hierarchy, content fields, storage, auth, slice order and release gates remain open. These assumptions are not new user approvals.
- This revision is a documentation update only. No code, technical experiments, external API verification, real user tests or Figma changes were performed.

## Historical v0.3.0 sources and coverage

| Source | Access and verification |
|---|---|
| `hinki-conversation.json` | Parsed in full: 301 entries (96 user, 205 assistant, including progress messages), 767,076 text characters. Starts with the initial Figma question and ends with the HAR extraction instructions. |
| Decision tables D001–D415 | All 415 distinct IDs found in original assistant decision rows, 435 row occurrences including updates. The final occurrence is authoritative for recorded status; earlier occurrences are indexed. |
| D416 | Explicit user English-first requirement M285 and assistant-assigned identifier M286. Not part of the original Grilling tables. |
| User corrections and agreements | Reviewed substantive corrections and acceptance context, particularly initial scope, audience, external channels, route interactions, Home, knowledge architecture and Harness. Broad confirmations do not ratify every illustration individually. |
| v0.2.0 EN specification | All modules used as baseline; revised affected documents and removed obsolete early-source limitation statements. |
| Original route screenshot | Previously inspected; prior source note retained. Not re-verified against live travel data. |
| Figma and external research | Original transcript contains historical research and Figma observations. Neither Figma nor market/technical sources were reopened in this audit. Historical external claims are not independently revalidated. |

The source export contains the complete numbered decision range and the initial and final conversation boundaries. That is sufficient for the Decision Log audit. It does not prove that all hidden, omitted, non-textual, regenerated, or attachment contents were exported. The file includes status entries as well as substantive conversation. The original transcript is stored separately, not duplicated into project-facing English files. See [Source Locators](source-locators.md) for its fingerprint and message IDs.

## Method and evidence model

1. Parse original decision table rows, preserving each occurrence and selecting the latest recorded status per ID. Normalize numbering (D01 becomes D001). Translate the latest decision text and status into English. Record original array positions, preceding user message and earlier record positions in the [Individual Decision Register](../decisions/product-register.md).
2. Compare thematic groups and specification language against the source records and substantive user corrections. Distinguish direct user requirements, acceptance of a direction, assistant proposals, preliminary choices, implications and deferred decisions. Do not interpret the preceding user locator as independent ratification of each row.
3. Retain accepted target V1 separately from first prototype scope. Review inconsistencies and carry forward unresolved questions. Remove the obsolete source-access blocker; do not close implementation uncertainties merely because the transcript is available.

## Material corrections and clarifications in v0.3.0

| Finding | Source | Consolidated treatment |
|---|---|---|
| Early decision provenance | D001–D157, original rows | Replace reconstruction status with individual source-backed entries and exact recorded status. |
| Product scope and central hypothesis | M016, M019, M022, M037 | Personalized Discovery + curated expertise + day routes; future concierge/agency is an intentional strategic trajectory, not V1. |
| Expert fallback | M034–M036, D20–D25 | Preserve the user's desire for personal recommendation by Olya after a failed match; operational commitment and SLA remain open. |
| Partnership and coverage | M040, M043, D35–D39 | Equal partnership is the user's intent, not Olya's agreement; initial coverage remains preliminary pending discussion and research. |
| Manual progress and dynamic replanning | M046, D44–D47; D236–D239 | Manual visited marking and requested adaptation are in scope, automatic tracking and dynamic background replanning are not. |
| Authentication | M052–M053, D54–D59 | Conditional seamless authentication is an accepted goal, while unified identity/account linking were proposed. |
| Social flow | M055–M056, D60–D63 | Agent conversation in external channels, result in Web App; Mini App and cross-channel context remain proposals. |
| Channel and GTM scope | M058–M067, D64–D82 | Phased channel integration accepted; specific channels, channel independence and exclusion of X are recommendations/proposals; detailed marketing after prototype tests. |
| Languages | M070, D83–D88; M285–M286 | Initial author knowledge base in Russian, RU/EN product and automatic adaptation; English project-facing artifacts. |
| Catalog/feed | D108, M082 | Excluded from prototype, not permanently excluded from V1 or later versions. |
| Result view | M095, M098–M100, D133–D144 | Card-first with animated overview/details; D144 originally proposed; later D186/D228 establish state preservation in specific contexts. |
| Recommendation policy | M104, M108, M111–M116; D145–D157 | Curated-first and Best Recommendation First accepted; auto result-type policy and mixed results preliminary. Preserve user's simplicity requirement. |
| Unified route UX | M129–M134, D176–D181 | Later explicit horizontal/vertical interaction correction supersedes separate route UI; logistical card/overview details preliminary. |
| Navigation/Home | M135, M156–M161, D187–D219 | Button visibility open; Adaptive Home and no empty sessions accepted; Adaptive Simplicity label proposed. |
| Knowledge architecture | M186, M192, M201, M210, D263–D308 | Small mock-first knowledge model, hybrid code/AI, complexity only when needed; no universal rule engine. Specific model structures remain provisional where recorded. |
| Analytics and development | D373–D377, D392–D415 | Metrics, thresholds, staged validation and sequence preserved with exact recorded status. Monorepo remains a hypothesis. |

## Historical v0.3.0 cross-specification reconciliation (superseded where conflicting)

- Closed expert catalog versus external facts: external data enriches or validates approved recommendations, never adds arbitrary recommendations. Unknown facts must remain unknown.
- Curated-first versus relevance: preserve expert intent; new routes may be generated when no suitable curated route exists. Do not misattribute AI work to Olya.
- Guest usability versus identity: no mandatory registration; safe external identity and guest-data transfer where supported. Exact storage, sync and linking need technical design.
- Adaptive Home versus navigation: preserve essential access without accumulating dashboard blocks. An empty new request does not create a Travel Session.
- Saved versus working state: do not automatically overwrite saved results; on-trip changes preserve visited stops. Undo and mutation handling need concrete contracts.
- Harness versus excessive complexity: code-led control and selective formalization are accepted principles, not a mandate for a universal ontology, solver or agent framework.
- Historical free V1 versus cost: superseded for commercial AI by D420–D421; ordinary abuse and cost controls remain appropriate.
- Quality versus efficiency: correctness and safety gates first; optimize cost per successful result, not token count alone.

## Historical v0.3.0 limitations and current next step

The missing-original-transcript blocker is resolved for the numbered decision audit. All 416 identifiers are traceable; this is not a claim of 416 independently user-ratified requirements or exhaustive sentence-level reconciliation of every historical research passage. The status column reproduces assistant-recorded status; some broad confirmations or inferred consequences require interpretation and remain conditional. The specification has not been signed off by Olya or verified against current Figma, real knowledge, actual users, current API policies or technical measurements. Beyond the subsequently fixed Next.js and Vercel constraints, no supporting stack, storage schema, provider, budget thresholds, production SLA or legal terms have been selected. No software has been implemented and no Evals executed. See [Open Questions](../product/open-questions.md).

The active next stage is autonomous Technical Research & Design for the first non-AI browse-and-save vertical slice, then deterministic quiz. Phase 2 technical work is deferred. The file organization, English wording and version number are editorial decisions. Further implementation choices must follow evidence, not the number of decisions in the register.
