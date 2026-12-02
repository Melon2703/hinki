# Phase 2 — Evaluation & Testing

Status: deferred; not authorized for implementation, scaffolding or detailed technical research in Phase 1. Historical content from product baseline v0.4.0 (06-evaluation.md, P06); reassess at explicit Phase 2 kickoff. See [active counterpart](../../product/evaluation.md) and [Phase 2 index](README.md).

## Phase 2 — Historical AI evaluation strategy (deferred)

> **Scope gate (D419–D425):** Phase 1 is the free, non-AI travel product. Phase 2 is the paid AI extension. No AI runtime, integration, Harness implementation, AI-specific infrastructure or AI experiments are Phase 1 deliverables. Historical AI requirements below are retained for Phase 2, not implementation instructions for Phase 1.

## Quality-constrained Optimization

1. Correctness & Safety gates: approved places only, valid references, verified constraints, feasibility within known data, no invented facts, preserved state and progress. Critical errors cannot be offset by speed or price.
2. Experience & Relevance: intent fit, experiential value, adaptation quality, route coherence, appropriate clarification.
3. Operational Efficiency: cost per successful result, tokens, calls, latency, retries, maintenance and ingestion effort. Choose the simplest sufficiently good solution.

Do not collapse all dimensions into an opaque score. Set thresholds and release gates after baseline. No known critical errors in tests does not imply zero real-world risk.

## Mechanisms and datasets

| Mechanism | Coverage |
|---|---|
| Unit tests | Rules, filters, calculations, state |
| Integration tests | Contracts, adapters, operations and recovery |
| Scenario evals | End-to-end multi-turn scenarios, results and agent behavior |
| Code-based evaluation | Checkable constraints, references, time, progress |
| AI-based evaluation | Relevance, meaning and explanations; not an absolute judge |
| Expert evaluation | Olya assesses travel value and application of expertise |
| Regression/baseline comparison | Comparable before/after results |

Synthetic dataset: controlled mocks with known logistics and scenarios. Expert dataset: verified places/routes and Olya's evaluations. Real-world dataset: de-identified real requests and failures when permitted. A held-out dataset is not directly optimized against. Several outcomes may be equally valid; specify criteria and acceptable alternatives rather than one arbitrary ID.

## Initial scenario catalog (proposed acceptance cases)

| ID | Scenario | Expected property |
|---|---|---|
| E01 | Specific request, sufficient context | Suitable candidate, no redundant clarification |
| E02 | Exploration | Relevant collection, reasonable size; nonduplicate expansion |
| E03 | Guided flow | No repeated answered questions; edits applied |
| E04 | Surprise Me | Theme delegated; only material questions |
| E05 | Conflicting soft preferences | Clarify consequential priority using real candidates |
| E06 | Hard constraint | Violating candidate not represented as suitable |
| E07 | Unknown critical attribute | Not represented as verified; check or honest no-result |
| E08 | Suitable curated route | Original preserved and attributed |
| E09 | Permitted adaptation | Concept and key stops preserved, feasible logistics |
| E10 | Material concept change | New Hinki route label, no false attribution |
| E11 | New route from selected places | Sequence, visit/travel time, coherence |
| E12 | Current result refinement | Correct context, Undo, saved snapshot unchanged |
| E13 | Active Trip | Prior visits/progress preserved, remainder adapted |
| E14 | Closed base without suitable candidate | No invented place; explanation and permissible next step |
| E15 | External/LLM outage | No unsupported promise; valid result retained |
| E16 | Context/Recents transition | No session mixing; unfinished question restored |
| E17 | Empty new request | No Recents entry; old state preserved |
| E18 | Changed preference | Session updated; profile not automatically overwritten |
| E19 | Budget exhausted/retry | Bounded execution; no duplicate or corrupt state |
| E20 | Out-of-scope request | Honest capability boundary, no invention |
| E21 | Weak retrieval | Detect loss of suitable candidates before AI |
| E22 | Mock vs real | Synthetic facts cannot leak into real recommendations |

Catalog, not implemented tests. Each requires fixtures, request/dialogue, assertions and permissible outcomes. Repeat AI runs under comparable conditions where useful; number of repetitions remains open.

## Development loop

Mock data + dataset → baseline Harness → eval runs → targeted improvement → regression → held-out check → expert assessment. Compare retrieval/ranking/model variants on identical inputs; record knowledge, prompt and code versions. Measure quality, critical errors, latency, tokens, cost including retries, tool calls and UX friction. Convert real failures to new regression cases with minimal data. Start with files, scripts and reports; standalone Evaluation Platform deferred.

E01–E22 are retained future scenario IDs; overlap with Phase 1 tests may be reused later. AI-specific tests, benchmarks and expert evaluation of intelligent adaptation begin only after Phase 2 authorization.
