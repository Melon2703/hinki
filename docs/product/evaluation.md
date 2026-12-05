# 06 — Evaluation & Testing

References: D356–D372, D419–D425. Quality gates and regression discipline remain; AI evaluation is deferred.

## Phase 1 — Non-AI quality and acceptance

Use ordinary unit, integration and end-to-end tests, deterministic fixtures and expert/user validation. Test correctness first, then relevance/usability and ordinary latency, cost and reliability. No AI judges, model benchmarks, prompt Evals or AI evaluation platform. Do not represent proposed acceptance cases as executed tests.

| ID | Candidate acceptance case | Expected property |
|---|---|---|
| P1-01 | Guest browses authored routes | Full published basic route content readable for free without AI/login |
| P1-02 | Browse places and route stops | Valid references, shared details, original ordering and attribution |
| P1-03 | Save, unsave, create/edit personal collection | Correct owner, no duplication/corruption, no mutation of expert content |
| P1-04 | Quiz matches places | Suitable approved places, reproducible result for same inputs/catalog |
| P1-05 | Quiz matches a route | Complete existing published route, original content preserved. Quiz stays active in the navigation bar when viewing either result type and opening its details. Back returns to the originating result |
| P1-06 | Hard or unknown critical constraint | Violating/unknown candidate is not falsely presented as verified |
| P1-07 | No suitable result | Show the closest published option when no standard match exists, including when no candidate meets all required criteria. Explain unmet or unconfirmed criteria and offer Edit criteria. If no published candidate exists, explain the limitation |
| P1-08 | Edit quiz answers | New match reflects answers; saved collections unchanged |
| P1-09 | Failure/retry | Preserve prior valid result, meaningful answers, saved items and progress |
| P1-10 | Guest sign-in and persistence | Data preservation according to agreed identity/storage contract |
| P1-11 | Localization and accessibility | RU/EN content policy, usable navigation without gesture-only access |
| P1-12 | Mock vs real | Mock content never masquerades as real approved data |
| P1-13 | Phase boundary | No runtime AI dependency, calls, keys, agent UI, AI billing or Harness implementation |
| P1-14 | Manual trip progress, when implemented | Explicit start, visited state and resume; no background replanning |

Select fixtures reflecting actual routes, places, missing data, quiz answers and expected acceptable results; verify real samples with Olya. Compare simple matching approaches only if needed using the same dataset. Assess whether quiz results improve decision effort vs browsing the same catalog, not whether AI performs better. Release gates and numerical targets remain open; do not make AI Evals a Phase 1 gate.

Deferred requirements from this document are preserved in [Phase 2 — evaluation](../deferred/phase-2/evaluation.md). Not part of current scope.
