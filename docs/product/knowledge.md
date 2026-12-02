# 04 — Content & Knowledge

References: D011–D025, D036–D039, D083–D087, D145–D163, D263–D327, D419–D425. Storage format not approved.

## Phase 1 — Minimal published content model

Design only enough data to display, save and match approved content without AI. Start with a small representative mock dataset, then validate a real sample with Olya; no bulk ingestion before the model proves useful. Preserve original author material and separate it from normalized fields and verified external facts.

| Logical entity | Minimum purpose (fields subject to technical design) |
|---|---|
| Place | Stable identifier, display name/description/media, location, approval/publication status, relevant quiz attributes, source/provenance, material constraints and available logistics |
| Curated Route | Stable identifier, title/concept, ordered place references and auxiliary stops/transfers where applicable, author notes, duration/origin/transport/quiz attributes when known, publication status and provenance |
| Personal Collection | User/guest-owned collection of references, separate from published expert content |
| Quiz criteria | Ordinary structured attributes and deterministic match rules; include only attributes useful in actual questions and content |

Use existing place references instead of duplicating facts in routes. Keep known, unknown and not applicable distinct; do not silently infer author approval or real-world feasibility. Display available facts, verification dates and caveats where material. Source content may be in Russian; localized RU/EN display content can be manually/editorially prepared. No AI translation or ingestion pipeline in Phase 1. A simple manual content preparation/publication process is sufficient until actual needs justify tools. External factual enrichment is allowed when necessary but does not expand the approved catalog automatically. No live APIs or comprehensive monitoring solely for future AI.

A quiz selects existing published routes or suitable places from the closed catalog. No obligation to represent all expert adaptation rules, semantic relationships, embeddings, context payloads or future AI-specific metadata now. Preserve stable IDs, original notes and useful structured fields so later work can extend the model without speculative abstraction.

Deferred requirements from this document are preserved in [Phase 2 — knowledge](../deferred/phase-2/knowledge.md). Not part of current scope.
