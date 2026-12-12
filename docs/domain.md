# Domain language and invariants

A compact Phase 1 glossary for consistent terminology across product, code, data and tests. Derived from [product specification](product/specification.md), [knowledge](product/knowledge.md), [content and data](technical/content-data.md) and [quiz design](technical/product-quiz.md). This is not a new physical schema or authorization to expand scope. If wording conflicts, consult those sources; provisional implementation choices remain provisional.

The [Phase 2 planning direction](product/vision.md#phase-2--digital-local-guide) applies across journey durations (D427).

| Term | Meaning in Phase 1 |
|---|---|
| Place | Expert-approved catalog location with stable identity and facts; public only when published. |
| Curated Route | Complete authored single-day itinerary with stable identity and ordered stops; original author content is preserved. |
| Route Stop | Ordered place, auxiliary activity or transfer; only the place kind requires a Place reference. |
| Publication Status | Draft, published or withdrawn; distinct from approval and fact verification. |
| Content Source | Provenance, original material reference and rights/approval record; private originals are not public catalog fields. |
| Saved Place / Saved Route | Deliberate user bookmark referencing catalog identity; not a copied or edited author record. |
| Personal Collection | User-owned ordered set of place references; not inherently a feasible itinerary. |
| Quiz Answers | Validated structured choices; practical constraints and preferences, not a prompt. |
| Quiz Result | Deterministic matching result: approved places, existing complete curated route, or honest no-match. |
| Guest Library | Versioned browser-local saves/collections, with explicit durability limits; no implicit server account. |
| Account Library | Owner-scoped persisted saves/collections; optional identity and explicit guest import in slice 6. |
| Active Trip | Explicitly started route instance with ordered safe snapshot, route revision and manual visited progress (slice 4). |
| Unknown | Missing or unverified fact; not a satisfied hard constraint, not equivalent to known none or not applicable. |

## Invariants

- Stable IDs identify catalog entities; titles and array indices do not. Published routes refer only to published places. Preserve order, original author notes and attribution.
- User saves, collection edits, quiz results and trip progress never mutate expert content. A bookmark can be removed without deleting catalog records; a collection's membership is managed explicitly. No silent overwrite of saved data.
- A quiz never invents a place or constructs a novel itinerary under the current selected design. Preserve route identity and author order; unknown critical constraints are not treated as met. Explain no-match honestly.
- Draft/withdrawn content and private originals are not exposed by public reads; owner bookmarks of withdrawn IDs can remain removable with an unavailable label. Active trip snapshot and editorial revisions are distinct.
- Guest storage and authenticated ownership are different boundaries; do not imply guest durability or cross-device sync before implemented. Private mutations require identity and ownership checks.
- Mock content is clearly synthetic and isolated from real publication. RU/EN localized text does not replace original author provenance. AI concepts belong to deferred Phase 2.
