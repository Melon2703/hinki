# Phase 2 — Product Analytics

Status: deferred; not authorized for implementation, scaffolding or detailed technical research in Phase 1. Historical content from product baseline v0.4.0 (07-analytics.md, P07); reassess at explicit Phase 2 kickoff. See [active counterpart](../../product/analytics.md) and [Phase 2 index](README.md).

## Phase 2 — Retained AI analytics (deferred)

> **Scope gate (D419–D425):** Phase 1 is the free, non-AI travel product. Phase 2 is the paid AI extension. No AI runtime, integration, Harness implementation, AI-specific infrastructure or AI experiments are Phase 1 deliverables. Historical AI requirements below are retained for Phase 2, not implementation instructions for Phase 1.

## North Star (preliminary)

Successful Travel Sessions: count of sessions in which a user achieves a useful travel outcome. Successful Session Rate: share of successful meaningfully started sessions. Empty openings are not sessions. Define success and observation window after research and early tests; do not automatically count every save as success.

Signals: view (weak), save (interest), usefulness confirmation, external navigation, trip start, visit mark, post-visit feedback. Later signals are closer to action but do not guarantee satisfaction or actual visits. Travel demand is episodic; daily retention is not mandatory. Missing visit marks do not prove nonattendance.

Cost per Successful Travel Session = defined total operating cost of a session cohort / successful sessions in that same cohort, including costs of unsuccessful sessions. Undefined when denominator is zero. Window, included costs (LLM, tools, infrastructure), cohort attribution and handling unfinished sessions remain open.

## Dimensions

Demand, activation, recommendation quality, conversion to action, retention, knowledge gaps, operational efficiency and UX friction. Funnel: start → result → engagement → usefulness → action → visit; not all stages are mandatory or linear. Parallel sessions and long intervals are possible. Segment by tourist/resident, RU/EN, channel, free/guided/surprise, result type, original/adapted/generated and new/returning user. Do not guess unknown attributes or impose mandatory questionnaires.

## Proposed minimal event catalog

Illustrative coverage, not approved API names.

| Group | Events |
|---|---|
| Session | started, resumed, clarification_requested, clarification_answered |
| Result | generated, unavailable, opened, refined, transformed, undo |
| Saved | saved, updated, removed |
| Trip | started, stop_marked, refined, completed, navigation_opened |
| Feedback | usefulness_reported, experience_reported, issue_reported |
| Execution | execution_started, completed, failed, budget_exhausted |
| Knowledge gaps | gap_detected (content/attribute/expertise/engine/unknown) |

Travel Session connects product events to execution telemetry. Proposed common attributes: event ID, session ID, time, channel, operation type, result/state, versions and minimal necessary properties. Harness telemetry: execution path, models, tokens, latency, cost, tool calls, validation, retries and failure reasons. Distinguish telemetry from user content; do not retain full requests by default. Pseudonymization is not anonymization.

Feedback: optional contextual prompts and user-initiated feedback via Profile, including guest access. Behavioral signals require appropriate consent/settings and legal basis to be defined before real pilot. Negative feedback may lead to current-result correction. Timing, frequency and format remain open.

Phase 2 adds paid conversion, selective test cohorts and AI cost per successful session including failed attempts. Pricing and paid retention metrics remain undecided. Do not implement AI execution telemetry or billing analytics in Phase 1.

## Privacy

Data minimization, consent/legal basis, settings and deletion. Do not log children's personal details, precise coordinates, sensitive data or conversations by default; use de-identified eval cases. Define policies, providers, retention and access before real launch. Dedicated analytics dashboard deferred.
