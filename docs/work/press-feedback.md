# Press feedback and activation

Branch `codex/mobile-performance`, based on
`ff161de48ec27f800924ab67304358cc345e5083`.
This change rebuilds input feedback and its action boundary. The
[performance baseline](mobile-performance-baseline.md) defines comparison
conditions and records the short-viewport navigation overlap and quiz document
loads.

## Interaction contract

- A native press compresses the visual child while held. A qualifying
  activation starts the shared 200 ms rebound. CSS exclusively animates the
  visual child's transform. The anchor, input, label or button keeps its
  resting geometry. During the rebound the visual child cannot take hits.
- Delayed controls invoke their action directly after the animation ends and
  the visual state clears. A repeat on a pending control shares that attempt.
  Immediate actions run during native activation. Their visuals can share an
  in-flight animation without suppressing independent actions.
- Each control, or form in the case of native submission, owns its own pending
  animation. A later same-tab navigation can supersede an older destination.
  A pending local action on another control is independent while its source
  page is still current. A local view switch uses the selected stop at commit
  if the carousel settles during the press. Native Back, a changed URL, unmount, backgrounding,
  user preference changes, and animation cancellation invalidate outstanding
  work. Actions already committed remain committed. The next press can start
  again after the interruption.
- Next Link still handles prefetch, external and modified navigation,
  alternate targets, and downloads. An accepted same-tab delayed destination
  commits through the router, with the link's scroll and replace semantics.
  The route view switch runs its local history update directly. Primary tabs
  keep their immediate native Next navigation. The destination icon grows
  once when it becomes active.
- Form feedback starts after native validation reaches the submit event.
  Finishing uses `requestSubmit(submitter)` with a local guard. This keeps
  submitter semantics, native validation at commit, and browser GET or dialog
  behavior. The actual submit callback runs once. Keyboard and assistive
  activation follow the native click or submit path. Reduced Motion commits
  immediately. An Escape or outside dismissal retains native dialog behavior.
  Schedule close restores the trigger focus in WebKit as well as Chromium.

[Interaction primitives](../../src/components/press-feedback.tsx) and
[feedback CSS](../../src/app/globals.css) are the implementation entry points.

## Migration inventory

| Control                                                                                 | Prior product behavior and migrated contract                                                                   |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Primary navigation capsule                                                              | Immediate navigation. Outgoing or activated icon feedback, with fixed hitbox.                                  |
| Home cards and language switch                                                          | Same-tab route changes wait for one rebound.                                                                   |
| Browse, route and quiz result cards, carousel detail links, saved rows, collection rows | Same-tab route changes wait for one rebound. Drag cancellation remains owned by the collection list.           |
| In-app Back, Saved pills, quiz type choices, edit criteria, browse and retry links      | Same-tab route changes wait where these controls navigate. A link to the current URL acknowledges immediately. |
| Route grid/carousel switch                                                              | One rebound, then the existing local View Transition and history update.                                       |
| Carousel arrows, bookmarks, visited, retries, collection candidate selection            | Immediate callbacks. Each has a stable hitbox and visual-only feedback.                                        |
| Quiz answer radio and checkbox                                                          | Native choice update immediately. The label's visual contents rebound.                                         |
| Quiz Continue and Show results, new collection Continue                                 | Native validated submission after one rebound.                                                                 |
| Add selected places, remove saved items or collection members, delete collection        | One rebound, then the existing persistence callback.                                                           |
| Schedule open and close                                                                 | One rebound, then show modal or submit the native dialog form. Escape and outside dismissal remain immediate.  |
| Google Maps and editorial source links                                                  | Native activation with immediate visual feedback, including new-tab and browser transient activation rules.    |

The artwork, grain, navigation dimensions and motion tokens stay in their
existing components. The active transform is on visual content. The existing
design audit records rest-state Figma differences, including the Saved route
photo crop. Existing screenshot baselines remain the regression reference.
[Hinki design system](../technical/design-system.md).

## Verification

Use the production build and the device profiles from the
[mobile performance baseline](mobile-performance-baseline.md). Run the
[press contract tests](../../tests/performance/press-interactions.spec.ts)
in addition to the unchanged screenshot suite. The contract tests pause a
real browser animation, inspect functional state and hit geometry, then
release it. They cover keyboard and touch, native constraint validation,
repeat suppression, cancellation, navigation ownership, and an external link
whose remote destination is intercepted in the test context.

```sh
pnpm build
pnpm check
pnpm test:unit
pnpm test:e2e
pnpm test:visual
pnpm exec playwright test -c playwright.performance.config.ts press-interactions.spec.ts
pnpm exec playwright test -c playwright.performance.config.ts interactions.spec.ts
pnpm exec playwright test -c playwright.performance.config.ts journeys.spec.ts --project android-throttled --output performance-results/press-comparison
```

The last two commands also run baseline assertions that intentionally expose
out-of-scope defects. The measurement comparison uses a separate output
directory to retain the baseline and candidate traces.

## Results

Production baseline build `tXHZkUgdGXSFMZg7ZoWXs` compared with candidate
`RNbMJLeZ0kgg5T2M4cSq8`. Candidate application diff SHA-256
`bd1de2ffcfa79528b6d269f3dc026d860e5ed46bdb70d5a759f31b4409618963`.
Both traces use the baseline Pixel 7 Chromium profile with 4× CPU slowdown,
150 ms latency and 1,600 Kibit/s download. Each side has one captured tour.
Step time includes the driver, intentional animation and network waits.
Script, style and paint figures are sums from the Chromium performance
trace, with possible nesting of script events.

| Journey                   | Step time baseline / candidate | JS events baseline / candidate | Style baseline / candidate | Layout baseline / candidate | Paint baseline / candidate |
| ------------------------- | -----------------------------: | -----------------------------: | -------------------------: | --------------------------: | -------------------------: |
| Places and place detail   |               2,535 / 2,563 ms |                 71.9 / 81.2 ms |             15.3 / 15.4 ms |              10.8 / 14.9 ms |              9.2 / 13.9 ms |
| Bookmark and mark visited |               2,785 / 2,780 ms |                 51.3 / 55.5 ms |             13.8 / 15.7 ms |                7.9 / 7.6 ms |              9.0 / 11.9 ms |
| Grid and carousel         |               2,303 / 2,298 ms |                 25.6 / 35.8 ms |           100.9 / 117.2 ms |              16.9 / 18.4 ms |             18.3 / 15.8 ms |
| Open and close schedule   |               1,928 / 1,929 ms |                 40.2 / 45.0 ms |             19.1 / 21.7 ms |                7.0 / 6.6 ms |               9.8 / 9.6 ms |

The selected windows each had zero Chromium `DroppedFrame` events in both
tours. Cold home LCP was 2,992 / 3,484 ms and warm home LCP was 360 / 340 ms.
The cold result is slower in this pair. Repeat both conditions before
attributing the change. Offline Brotli totals for all static JS/CSS were
182,642 / 182,321 bytes and 7,689 / 7,717 bytes respectively. The single trace
pair establishes neither a speedup nor real-device smoothness.

- Production build, lint, format, TypeScript, 11 unit tests, 26 e2e tests,
  and four visual tests passed. The existing screenshot baselines were retained.
- All 27 new press contract checks passed in Desktop Chromium, Android
  Chromium, and iPhone WebKit. The combined diagnostic run had 40 passes,
  three existing short-screen overlap failures, and two native touch injection
  skips. Chrome touch cancellation is covered. WebKit's native touch
  interruption still needs the physical protocol.
- The throttled comparison completed every journey and reported zero captured
  console warnings or errors. Its no-extra-document assertion still surfaced
  the three baseline native Quiz GET loads.
- The Figma readback covered the navigation master, Places and Routes screens,
  Saved completion and the open schedule. The known Saved photo difference
  remains outside the interaction scope.
- Physical iOS Safari, Android Chrome and assistive-technology testing were
  unavailable. No preview or production deploy was made.

## Changed files

- Primitive and styles. `src/components/press-feedback.tsx`,
  `src/app/globals.css`, and the removal of the document-level mount in
  `src/app/[locale]/layout.tsx`.
- App entry points. `src/app/[locale]/page.tsx`,
  `src/app/[locale]/not-found.tsx`, `src/app/[locale]/quiz/page.tsx`,
  `src/app/[locale]/quiz/error.tsx`.
- Catalog. `src/features/catalog/presentation.tsx`, `place-actions.tsx`,
  `place-detail.tsx`, `route-detail.tsx`, `route-stops.tsx`,
  `route-schedule.tsx`, and `google-maps-link.tsx` in the same directory.
- Library. `src/features/library/bookmarks.tsx`, `collections.tsx`,
  `ordered-places.tsx`, `remove-action.tsx`, `saved-routes.tsx`, and
  `visit-button.tsx` in the same directory.
- Quiz native options. `src/features/quiz/quiz-options.tsx`.
- Tests. The new `tests/performance/press-interactions.spec.ts` and updated
  `tests/e2e/browse-save.spec.ts`, `personal-collections.spec.ts`, and
  `quiz.spec.ts` in the same directory.
- Documentation. This work record and the pointer in `docs/README.md`.

## Follow-up on the first frames

The previous rebound moved from the held 0.95 scale to 0.97 on the first
release frame, then compressed back to 0.95 in the first 46 ms. Primary tabs
also started both outgoing and incoming icon animations. A cold-navigation
regression test captured both animation starts. That patch made the release start from the held scale
while retaining the overshoot.
The primary tabs acknowledge the hold and start one icon entrance on arrival.
The 200 ms timings and the immediate primary navigation contract still apply.

The subsequent frame sweep measured scale 1.01277 at 80 ms. The release
passed its resting scale before returning to it. The shared release now uses
two keyframes, from 0.95 to 1, with ease-out over the same 200 ms.

## Painted surfaces

Catalog and home cards and styled buttons now carry their surface paint on
the moving visual layer during feedback. The resting elements keep the same
hitboxes. A catalog bookmark stays independently tappable. The capsule's
48 px selected artwork starts at 47.5% of its size, which is 95% of the
24 px idle artwork. It grows to 200% of that idle size with the shared
200 ms ease-out. These changes animate transforms without per-frame
JavaScript or new network assets. Phone GPU performance remains unverified.

## Held feedback and icon states

The held visual uses a 65 ms transform transition. The release still has
its 200 ms action boundary. Card bookmark artwork scales during the card
press while the bookmark retains its independent hitbox. Bookmark and visit
artwork variants crossfade using opacity.

The tab bar remembers the last committed active section across route
renders. Incoming and departing artwork share the same center point,
rescale in opposite directions, and crossfade their active and idle art over
200 ms. Reduced Motion uses the final state without waiting. The tab bar
keeps both artwork layers only for the active and most recently active
tabs, plus the idle artwork for other tabs. No polling or per-frame
JavaScript is involved.

## Card bookmark geometry

The earlier test inspected the icon wrapper's scale. It missed that the
bookmark and card scaled around different centers. The bookmark visual now
uses a card-sized layer during the card press, with the artwork in its
resting grid position. The native bookmark button stays in the corner. The
regression test measures the actual SVG width, height and coordinates at the
same animation frame as the card. It verifies that the SVG follows the
card-center transform and that the button rectangle stays fixed. The Android
profile also saves same-viewport crops of the resting and pressed states.

## Persistent section navigation

The locale layout owns the fixed capsule, content mask, and home indicator.
Individual page shells render their content independently. The capsule
derives the selected tab from the committed path and its browse context.
Route and place detail links can retain the Routes, Quiz, or Saved context.
A section change animates the old and new icons. Navigation within the
same section keeps its icon in place. The static shell fallback derives the
tab from the path so initial routes do not display an unrelated Home state.

The history regression verifies the identity of the capsule DOM node across
card navigation, route details, and browser Back and Forward. It also records
active-tab mutations and verifies that Home is selected only when visiting Home.
