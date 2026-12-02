# 07 — Product Analytics

References: D019, D022, D031, D240–D248, D323–D326, D373–D384, D419–D425. Metric definitions remain hypotheses.

## Phase 1 — Free product outcomes

Measure whether people find and use relevant content, save places into personal collections, use quiz matches and return for actual travel needs. Distinguish browsing, quiz and deliberate saves; a page view or save alone is not proof of successful travel. A preliminary Successful Travel Session concept may be retained with a non-AI definition; do not require chat sessions or AI telemetry. Define denominators and observation windows after user research. Cost per successful outcome can include ordinary serving and operational costs; no token accounting or AI metrics now.

| Group | Illustrative events (not API contracts) |
|---|---|
| Browse | route_list_opened, route_opened, place_list_opened, place_opened |
| Quiz | quiz_started, answer_changed, quiz_completed, match_returned, no_match, result_opened |
| Library | place_saved, place_removed, collection_created, collection_updated, collection_removed, route_saved |
| Use | navigation_opened, share_initiated, trip_started/stop_marked/completed when implemented |
| Feedback / quality | usefulness_reported, issue_reported, no_match_reason, operation_failed |

Segment by content/quiz entry, result type, language, tourist/resident where voluntarily known, acquisition channel and new/returning use. Use minimal pseudonymous identifiers only where needed; no raw sensitive answers or full personal histories in event logs by default. Measure quiz completion, no-match rate, usefulness, save/collection usage and return for a real need. Keep events lean; no standalone analytics dashboard. Exact success metric, collection semantics, retention and consent remain open.

Deferred requirements from this document are preserved in [Phase 2 — analytics](../deferred/phase-2/analytics.md). Not part of current scope.
