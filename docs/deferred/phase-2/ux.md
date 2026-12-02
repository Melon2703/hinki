# Phase 2 — UX & Information Architecture

Status: deferred; not authorized for implementation, scaffolding or detailed technical research in Phase 1. Historical content from product baseline v0.4.0 (03-ux.md, P03); reassess at explicit Phase 2 kickoff. See [active counterpart](../../product/ux.md) and [Phase 2 index](README.md).

## Phase 2 — Retained agent-first UX (deferred)

> **Scope gate (D419–D425):** Phase 1 is the free, non-AI travel product. Phase 2 is the paid AI extension. No AI runtime, integration, Harness implementation, AI-specific infrastructure or AI experiments are Phase 1 deliverables. Historical AI requirements below are retained for Phase 2, not implementation instructions for Phase 1.

## Principles

Mobile-first Web App is the initial hypothesis. Minimize cognitive load through accepted progressive disclosure and adaptive Home principles; Adaptive Simplicity is the proposed cross-cutting label (D209). Do not turn Hinki into a dashboard or chatbot. Adapt visual emphasis while preserving familiar navigation. Animations should clarify transitions without being required for use; prototype specific gestures, accessibility and motion design.

## Information architecture

| Node | Purpose |
|---|---|
| Home | New request or resume a relevant scenario |
| Result | Overview, Recommendation Cards, Place Details; not a dedicated global tab |
| Library | Saved and Recents |
| Profile | Account, preferences, settings, data, feedback, About |
| Agent Overlay | Cross-cutting action over the current context, not a separate section |

Preliminary bottom navigation: Home — Hinki — Library. Profile via avatar. Agent invocation through the navigation bar is accepted; visibility on individual screens remains open. Avoid duplicating free input on Home. Contextual onboarding rather than mandatory screens; deep links may open a place, collection or route. Mascot deferred. Historical D108 excluded a catalog; superseded for Phase 1 route/place browsing. A complex feed remains deferred.

## Adaptive Home

One adaptive composition, not accumulated widgets. Emphasis can shift from new input to unfinished sessions or an active trip. Keep secondary actions compact and provide clear recovery paths. Starting a new request must always remain one action away. Preliminary priority for concurrent scenarios: active trip, unfinished planning, new request; specific composition is undecided.

| State | Primary emphasis |
|---|---|
| Initial | Free input, Help Me Decide, Surprise Me |
| Unfinished session | Resume the last discussion |
| Active trip | Resume route and progress |
| Combined | Highest-priority scenario, compact access to others |
| Recent completed result | Return to result without clutter |

Start a New Request resets Home to its initial state without ending another session/trip. No Travel Session is created until request submission, first guided answer or Surprise Me launch. Leaving before meaningful interaction does not create an empty history entry; returning restores the relevant current state.

## Input and clarification

Free input is primary for the future AI interaction, not the overall Phase 1 product. Guided flow and Surprise Me are alternatives, not a mandatory mode picker. Guided flow is a conversational wizard, not necessarily a traditional chat: one active question, appropriate quick answers or text, editable previous answers, optional questions can be skipped. No artificial fixed progress indicator. Generate when context is sufficient. Surprise Me delegates destination, theme, places and result format (D128); clarify only material practical constraints, use existing context, balance novelty and preferences. Disclose consequential assumptions. Conversation logic is shared across supported channels (D127), though UI capabilities vary by channel.

## Shared result experience

Overview → Recommendation Card → Place Details. Horizontal movement between places; vertical movement into selected-place details. Same mechanics for collections and routes, clearly labeled result type. Photo-backed cards, brief description and personalized relevance explanation; author content and personalized explanation remain distinguishable. Overview shows all places; animated transitions are agreed (D135), but list/grid selection and exact Mission Control-like animation are prototype decisions. Preserving context across views was initially proposed (D144); later screen-state preservation and position during result updates were accepted (D186, D228). Test exact behavior across view transitions. Proposed accessibility measure: visible alternative to gestures for opening details.

Routes differ by ordered visits and logistical context. Preliminary: cards show timing and progress, Overview shows schedule and transfers; auxiliary actions without a specific place are not independent cards. Built-in map deferred; external navigation retained. No separate route navigation mode.

## Contextual Agent

The navigation-bar button opens an animated overlay above the current screen. Bottom sheet/container transform are concepts, not final designs. Closing preserves state and position. Reopening in the same context restores unfinished questions; switching contexts does not automatically continue an unrelated session. Library context includes saved content or explicitly selected places if selection exists; result context includes the result and current place. New requests are possible from Library: context is a hint, not a restriction. Quick actions and placeholder text are hypotheses to test against visual clutter.

Agent considers profile, Travel Session, collection/route and current place. Resolve scope automatically: here refers to place; replace refers to the stop; less driving refers to route; tomorrow in the mountains may start a new session. Clarify material ambiguity; no manual scope switch.

| Request type | Result UX |
|---|---|
| Informational | Answer inside overlay; main screen unchanged |
| Refinement | Updated result in main UI; concise explanation |
| Transformation | Collection becomes route with familiar mechanics |
| Clarification | Question in relevant interaction |

Execute by Default: clear reversible action immediately; ambiguous action clarified; irreversible action confirmed. Undo last change, no full version manager. Do not automatically overwrite a saved result. Undo UI and precise transitions remain prototype decisions.

## Library and recovery

Saved contains intentionally saved places, collections and routes, optionally filtered. Items can be removed; folders and social mechanics excluded from V1 (D048–D053). Recents represents Travel Sessions, not generation or chat lists, including unfinished meaningful sessions. Opening restores a result, unanswered question or result with unfinished refinement. A scenario groups its request, collection, transformation and subsequent refinements. Resume through current agent context, Home or Recents. Full transcript access is neither required nor excluded; an agent-button indicator remains a hypothesis.

Active Trip: explicit start, manual progress, completion, quick return from Home. Same cards and overlay; no forced GPS mode. Refinement affects remaining itinerary.

## Profile, feedback and errors

Profile via avatar, including guest access: Account (sign-in, connected accounts when applicable, sign-out), Travel Profile, Language, Privacy & Data, Feedback (review, bug, suggestion), About (expert basis and legal documents). No feedback tab, public profiles or gamification.

Prompt for explicit feedback selectively in relevant contexts; never require it. Negative feedback can lead to agent-assisted correction. Behavioral signals do not prove value. Keep empty states concise, without invented filler. Connection or generation failures allow retry without losing progress; keep previous valid results. Show uncertainty where facts are unavailable. Full offline mode deferred.

## Visual reference

Figma: https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=1-2 — early mockups, not final designs. The original discussion records onboarding, modes, free input, guided flow, Surprise Me, stacked cards, details, social flow and mascot. Figma was not reopened in this consolidation. Review the current design during UX work; later agreed textual decisions take priority over early mockups.

The Figma file was not re-opened for v0.4.0. Rework the initial Home/navigation around free content and quiz before implementing; do not blindly implement old AI-first mockups.
