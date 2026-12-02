# Phase 2 — Recommendation Logic & Future Harness Architecture

Status: deferred; not authorized for implementation, scaffolding or detailed technical research in Phase 1. Historical content from product baseline v0.4.0 (05-harness.md, P05); reassess at explicit Phase 2 kickoff. See [active counterpart](../../product/quiz-matching.md) and [Phase 2 index](README.md).

## Phase 2 — Historical hybrid Harness design (deferred)

> **Scope gate (D419–D425):** Phase 1 is the free, non-AI travel product. Phase 2 is the paid AI extension. No AI runtime, integration, Harness implementation, AI-specific infrastructure or AI experiments are Phase 1 deliverables. Historical AI requirements below are retained for Phase 2, not implementation instructions for Phase 1.

## Goal and boundaries

Controlled hybrid system, not an autonomous LLM receiving the entire knowledge base. Code-first where sufficient; AI for language, semantic assessment, expert interpretation and communication. Minimum Effective Complexity: no universal framework, elaborate rule engine, multi-agent architecture, vector database or dynamic router without demonstrated need. Optimize quality, cost, latency and maintenance together.

```mermaid
flowchart TD
  U[Web / Social interface] --> H[Harness: orchestration and state]
  H <--> M[AI model calls]
  H <--> C[Code and algorithms]
  H <--> K[Knowledge base]
  H <--> E[External data adapters]
  H --> V[Validation and telemetry]
  V --> R[Result or clarification]
```

Responsibility map, not physical topology or fixed workflow. Channels should not own independent copies of recommendation logic.

## Responsibility and contracts

| AI | Code / Harness |
|---|---|
| Interpret free requests and contextual references | Structured state, identity and permissions |
| Semantic evaluation and proposed actions | Candidate retrieval, filtering and calculations |
| Clarify intent and material trade-offs | Control workflow, tools and budgets |
| Interpret complex expertise | Apply formal rules and check constraints |
| Explain the result | Validate, apply changes atomically, persist and emit telemetry |

Use typed contracts and structured outputs for machine-consumed results. Validate syntax, semantics, identifiers, action authorization, constraints and provenance. AI must not directly mutate user data, routes or the knowledge base. Code executes allowed actions according to Execute/Clarify/Confirm and Undo rules. Do not parse arbitrary prose as commands. Natural language serves semantic content, not hidden side effects.

Illustrative operation, not an approved schema:

```json
{"action":"replace_stop","target":"current_stop","preferences":{"experiences":["nature"]},"preserve_existing_constraints":true}
```

## State-first, Context-on-demand

Travel Session stores intent, constraints and their strength, preferences, answers, current result, context and status independently of the LLM. Keep conversation separately under applicable retention rules; it may contain nuances absent from structured state. Resolve relative dates to concrete dates using user context. Updates must not leave conflicting old and new constraints active.

Assemble context per operation: permitted profile/preferences, structured state, relevant messages, current object, retrieved knowledge and needed facts. Do not send entire history or base by default. Advanced compression/AI memory only when justified. UI operations (save, open, manual progress) may not require an LLM; free text may require interpretation.

## Recommendation pipeline

1. Interpret/clarify: structured intent from free input or guided UI; use known context and priorities. Do not require every answer upfront.
2. Retrieve: broad candidates via structured attributes, region, categories, tags and relationships; a small base can use a full scan. Do not exclude candidates solely for missing soft preferences.
3. Filter: mandatory constraints and formal rules. Distinguish true, false and unknown. Verify unknown critical conditions; do not treat them as satisfied. Do not filter on unconfirmed travel duration as if it were known.
4. Rank/select: simple preliminary relevance scoring only where helpful. AI evaluates semantic nuances of remaining candidates and can request clarification, additional facts or wider retrieval. Scores are not ground truth quality.
5. Validate: approved places only, existing references, constraints, facts and logistics. Generated prose is not proof of correctness.
6. Present/persist: result-first UI and personalized explanation when useful; Harness persists state.

Not a mandatory fixed pipeline. Interleave retrieval and clarification as needed. If no suitable candidate exists, explain or offer a permissible trade-off instead of inventing one.

### Route Intelligence

Curated-first subject to user relevance: original → allowed adaptation → new route. Code computes logistics, order, durations, constraints and feasibility; AI assesses experiential coherence and semantic choices. Do not generate every combination. Use curated routes, clusters, links and simple heuristics where available. Evaluate visit, travel, break and return time together. For active trips retain visited history and adapt the remainder. Missing facts require clarification or explicit uncertainty rather than a feasibility promise.

### Baseline comparisons (proposed)

A: no separate retrieval, scan the small mock catalog, apply mandatory code filters, then AI selection. B: programmatic retrieval/filtering and AI selection. C: B plus preliminary ranking. Keep mandatory filters identical in all variants (illustrative comparison in question 45). Sending the entire unfiltered base to an LLM may be a separate diagnostic, not a requirement. Compare on identical data and evals; indexes, full-text/vector retrieval, scoring formulas and route solvers remain open. Simple B without full ranking may suffice. Specifically evaluate candidate recall before AI.

## Adaptive Execution

Do not fix call counts or execution levels. Deterministic operations, lightweight AI, hybrid pipelines and deeper processing are illustrative paths. Choose the least costly adequate path; go directly to more capable processing when complexity is evident. Escalate only as warranted. Bound tokens, LLM/tool calls, retries, latency, cost, technical user/service limits and abuse. Budget exhaustion does not permit unverified output: return validated results with caveats, clarify, or explain failure. Thresholds, models, vendors, caching and budgets follow baseline measurements. Beyond per-execution limits, monitor aggregate expenditure and support a configurable service budget cap; stopping and notification policy remain open (D089–D093). Commercial access must be paid, with selective test exceptions (D420–D421); revisit entitlement enforcement, metering and billing only in Phase 2.

## Reliability and telemetry

Mock external adapters and failures initially. Recovery-first: preserve valid result after failed refinement, retain answers and progress, enable safe retry. Proposed implementation consideration: idempotent operations and consistent state writes on retry. Trace execution steps and failure reasons with minimal personal data; correlate execution with Travel Session. Include evals and unit/integration tests from the start.

Open: stack, storage, contracts, model choice, retrieval/ranking/routing, adapters, thresholds, authentication and deployment. See [Open questions](open-questions.md).

Reassess this conceptual architecture at the start of Phase 2 using real Phase 1 data and current technologies. No AI research spike, integration, implementation or dependency is on the current critical path.
