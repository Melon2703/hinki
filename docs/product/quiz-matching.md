# 05 — Deterministic Quiz Matching

References: D287–D355, D417–D425. The Harness is intentionally deferred. This document is not authorization to implement an AI runtime now.

## Phase 1 — Ordinary deterministic quiz matching

Use a small application module or equivalent ordinary program logic, not an agent or generic orchestration framework. Flow: structured quiz answers → validate input → retrieve published candidates → filter by applicable constraints → select/rank if helpful → validate references and result type → display a place collection or original route. The route path selects an existing curated itinerary, unless a later explicit product decision authorizes deterministic assembly.

A full scan of a small catalog or straightforward database filters may be sufficient. No fixed scoring formula or infrastructure choice is mandated. Use explainable criteria and a reproducible tie-break; validate with representative fixtures. Unknown critical constraints do not qualify as met. When no standard match exists, show the closest valid published candidate of the requested kind as an alternative, explain unmet or unconfirmed criteria, and allow editing answers. If the catalog has no valid published candidate of that kind, show the limitation and allow manual browsing. Do not invent places, mutate authored routes or claim feasibility beyond source data.

The technical design v0.2.0 selects the initial implementation, storage and contracts in the Next.js/Vercel context; validate its provisional defaults during delivery. Ordinary typed input/results, data access, persistence and permissions are useful now; AI-specific action schemas, model adapters, LLM context, prompts, tool calling, budgets, queues, vector indexes, workflow engines, AI billing and AI Evals are not. Do not create a Harness package or abstraction merely to anticipate Phase 2.

Deferred requirements from this document are preserved in [Phase 2 — harness](../deferred/phase-2/harness.md). Not part of current scope.
