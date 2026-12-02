# 03 — UX & Information Architecture

References: D102–D262, D419–D425. Current phase prioritizes browsing, saved collections and deterministic quiz. [Figma](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=1-2) remains a provisional visual reference. It has not been reopened during repository consolidation. Rework the early AI-first Home/navigation around free content and quiz before implementing; current textual requirements take priority over historical mockups.

## Phase 1 — Active UX

Mobile-first, result-first, Adaptive Simplicity: preserve the earlier shared card interaction and minimize cognitive load. No mandatory onboarding or mode-selection wizard. No agent button, agent overlay, conversational UI, free-form AI input or AI-specific Surprise Me in Phase 1. Do not render disabled AI placeholders as a release requirement.

| Surface | Behavior |
|---|---|
| Home / discovery | Clear entry to free authored routes, list of places and quiz. Adaptive emphasis may prioritize an active trip or saved collection without a dashboard. Exact hierarchy and navigation remain design choices. |
| Routes | Browse a simple published collection; route detail shows ordered visits, author notes and logistics as available; public deep links are recommended. |
| Places | Browse approved locations and open details; save/unsave directly. |
| Quiz | Short structured questions with answer controls; editable previous answers, optional skips, clear completion, deterministic result. No conversational clarification or AI. |
| Result | Shared Overview → Card → Place Details; explicitly distinguish route from place collection, show order for routes and explain match with existing content/rules if useful. |
| Library | Saved places, personal collections and saved routes where applicable; create/edit/remove collections and items; meaningful quiz recents/resume only when useful. |
| Profile / settings | Language, optional account, privacy, feedback, About; no global feedback tab. |

Navigation and placement of routes/places/quiz should be prototyped, not prematurely fixed. Retain horizontal movement between cards and vertical access to details with accessible alternatives; route and collection views use the same mechanics. Photo-based presentation and meaningful animated transitions remain desired, not blockers to a functional slice. A public content catalog is now in scope, but no complex feed, filters, taxonomy or social features without evidence. Earlier D108 exclusion is superseded for the simple route/place catalog.

Quiz answers are explicit controls, not natural-language prompts. Prefer few questions based on the actual content. Show an honest empty/no-match state and ways to change answers or browse. When answers change, preserve existing saved collections. No fabricated match score or personalized text. Allow users to browse independently of the quiz.

Library retains deliberate saves separately from any quiz history; do not create history for empty openings. Guest data transfer and storage follow the technical design subject to validation; prevent accidental loss on sign-in or failure. Active Trip (non-AI): explicit start, manual visited marking and resume when implemented; no intelligent or automatic replanning. Profile feedback and error recovery remain active principles.

Deferred requirements from this document are preserved in [Phase 2 — ux](../deferred/phase-2/ux.md). Not part of current scope.
