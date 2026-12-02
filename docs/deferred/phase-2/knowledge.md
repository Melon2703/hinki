# Phase 2 — Content & Knowledge

Status: deferred; not authorized for implementation, scaffolding or detailed technical research in Phase 1. Historical content from product baseline v0.4.0 (04-knowledge.md, P04); reassess at explicit Phase 2 kickoff. See [active counterpart](../../product/knowledge.md) and [Phase 2 index](README.md).

## Phase 2 — Retained conceptual knowledge extensions

> **Scope gate (D419–D425):** Phase 1 is the free, non-AI travel product. Phase 2 is the paid AI extension. No AI runtime, integration, Harness implementation, AI-specific infrastructure or AI experiments are Phase 1 deliverables. Historical AI requirements below are retained for Phase 2, not implementation instructions for Phase 1.

## Knowledge-first

Model knowledge before bulk ingestion, validate on mocks and a small real sample before scaling. Coverage of useful travel scenarios and connectedness matter more than place count. Do not fix the number of places, clusters or routes before researching demand and auditing Olya's material.

The future extended model serves both code and AI; Phase 1 uses only necessary ordinary content and quiz attributes. Separate Knowledge Model from Presentation Model: preserve original knowledge and author text; adapt the user-facing representation without distortion. Keep travel rules declarative where practical, outside code and prompts. Code interprets supported structures; new classes of rules may require implementation changes.

## Logical entities

| Entity/group | Content |
|---|---|
| Place | Identity, experience, suitability, logistics, constraints, route role, expert notes, provenance |
| Place Relationships | Material relationships: complement, alternative, sequence, dependency, incompatibility (preliminary types) |
| Curated Route | Concept, ordered references to places, logistics, adaptation rules, expert notes |
| Travel Expertise | General and contextual rules, including regional and seasonal nuances |
| External Data | Current facts necessary for feasibility |

Place Core + Extensions: common core plus groups of attributes for different place types (nature, food, wine, culture, hiking, etc.). A place can have multiple extensions. Add only extensions required by actual test needs.

## Selective Formalization

Structure what is useful to verify, filter or calculate. Keep semantic observations and subjective nuances in text. Typed data, machine-evaluable rules and relationships are tools for reducing context and improving reproducibility, not goals in themselves. Candidate structured fields: coordinates, activities, visit duration range, conditions, costs with units and dates, accessibility. Avoid arbitrary scores such as romantic appeal 8/10 without a methodology.

Preliminary rule semantics: scope, condition, effect, strength, rationale and provenance. Hard constraint, strong/soft recommendation and contextual insight are working categories, not a fixed enum. Confirmed absence differs from unknown. Safety/feasibility restrictions cannot be waived by preference. Start with simple condition/effect types; no universal rule engine. Manually formalized rules must justify their maintenance effort through quality or cost benefits.

## Relationships and routes

Sparse & Computable Relationships (preliminary): store material explicit relationships; compute proximity, compatibility and additional combinations on demand. Relationships may be directional, conditional or group/attribute-level. Do not store all pairs; no graph database requirement. Distinguish explicit expert relationships, rule-derived links and computed links. Proximity is not evidence of author endorsement.

Minimal curated route: Concept, Stops (ordered references), Logistics (transport, origin/destination, duration, activities), Adaptation (key stops, allowed changes), Expert Notes. Do not duplicate place facts or enumerate all variants. Without adaptation rules, do not treat structural changes as author-approved. Material concept changes become a new Hinki route. See [Route source](../../history/route-source.md).

## External data and freshness

Demand-driven Enrichment: store stable data, reuse sufficiently fresh data, fetch dynamic facts when material to quality, feasibility or safety. Use mocked external APIs during development. Maps: coordinates, addresses, distances and travel durations. Other fact sources: hours, prices, availability, weather and road conditions. Straight-line distance is not driving duration. External facts do not authorize new places.

Contextual Knowledge Validation: capture source and verification date where material. Apply different freshness requirements to stable, expert, mutable and dynamic information. Verified closure requires adapting the result without changing the author original. Evaluate source reliability and record conflicts; external platform ratings do not replace expert judgments. Explicitly represent uncertainty; verify critical facts or do not represent a recommendation as verified. Full-catalog monitoring is outside V1.

## Provenance and ingestion

- Distinguish original expert content, normalized statements, external facts, machine inferences and mocks. Never attribute AI observations to Olya.
- For Phase 2, extend the existing Phase 1 catalog and test fixtures to cover bad combinations, seasonality, failures and missing data; evaluate advanced ingestion only then.
- Olya's content inventory has not been audited. Potential sources include guides, posts/videos, private notes, routes and experience. Do not assume access or rights.
- Later Olya describes places and routes naturally; AI structures the material, identifies gaps and requests clarification. The expert confirms material conclusions. No technical-format work required of Olya. The interface and approval flow remain open.
- Demand-driven Expansion: Content Gap (missing place), Attribute Gap (missing characteristic), Expertise Gap (missing rule), Engine Gap (knowledge exists but Harness misapplies it). Begin with structured logs and manual analysis, not separate administration or autonomous agents.

Open: physical storage, schemas and identifiers, sources/licenses, approval and freshness workflow, supported rule types, pilot coverage. Validate using [Evals](evaluation.md).

The original conceptual model remains a design hypothesis for Phase 2. No requirement to create all relationship types, rule engines or adaptation metadata before Phase 1 release.
