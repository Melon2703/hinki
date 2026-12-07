# Mobile web acceptance

2026-12-07 · `codex/mobile-performance` · `b698ce0` plus local cleanup. The comparison starts at the [original baseline](mobile-performance-baseline.md), `ff161de`. The [browser audit](mobile-browser-audit.md) and [resource optimization report](mobile-resource-optimization.md) retain the earlier observations and intermediate comparisons.

## Changes

- Removed the unused `.muted` and `.text-action` rules and the unreferenced public detail flower SVG. The live flower is inline. Consolidated identical Quiz grid declarations and grouped shared 44 px catalog controls. Reference checks included dynamic artwork names, tests, scripts, handoff material, and other public assets. The design tokens and archived materials were retained. The dependency and lockfile review found no removable package. `@hello-pangea/dnd` powers collection pointer and keyboard reordering, and Code Connect is development tooling.
- Kept a failed collection rename and its error available when reopening Settings within Saved. The existing recovery test failed on the original production build and passed after the fix. A successful rename still survives reload. Unsaved drafts remain in the mounted browser view.
- Updated the existing motion checks to exercise the approved press cycle and nav scale, current hitboxes, immediate local actions, client-side Quiz history, and reduced motion. Dropped checks tied to removed held scaling, rebound, View Transition markers, old nav entrance attributes, and native Quiz document submission. Retained view switching, selected-stop restoration, repeat activation, keyboard, external links, and history coverage.
- Confirmed the [design handoff](../technical/design-system.md) against live Code Connect and a fresh read-only Figma export. All 187 variables and 24 exported Poppins styles matched the checked-in export. The checker now rejects undefined CSS text roles used by application styles. Responsive exceptions include content growth and native scrolling for narrow or localized layouts, bottom safe-area spacing, and static shading over the schedule.

## Verification

| Command | Result |
| --- | --- |
| `pnpm check` | `pnpm lint`, `pnpm format:check`, and `pnpm typecheck` passed |
| `pnpm build` | Production build passed. Build ID `nAx8ZeQPGWVc4M0XCDZ2O` |
| `pnpm test:unit` | 11 passed |
| `pnpm check:design-tokens scripts/design/figma-tokens.json` | 187 variables and 17 CSS text roles passed. Removing both section-heading declarations in a temporary copy correctly failed |
| `pnpm test:e2e --workers=1` | 27 passed |
| `pnpm test:visual --workers=1` | Four scenarios matched existing snapshots |
| `pnpm exec playwright test -c playwright.performance.config.ts press-interactions.spec.ts interactions.spec.ts --output=performance-results/acceptance-interactions` | 58 passed, two skipped because native touch-cancel injection requires Android Chromium |
| `pnpm exec playwright test -c playwright.performance.config.ts journeys.spec.ts --output=performance-results/acceptance-runtime` | Four production profiles passed |
| `git diff --check` | Passed |

Browser commands used the pinned Chromium 159.0.8154.6 and WebKit 27.2 from the existing Playwright cache. Initial browser runs could not launch because the default cache lacked these revisions and the sandbox blocked Chromium launch from the alternate cache. An isolated launch outside the sandbox resolved both issues. The production journey captured zero application errors. Chrome's default favicon request still returns the historical 404.

Production browser checks exercised EN and RU, Home, Places, Routes, the place hero and docking, modal schedule, Quiz entry through results and Back, all Saved views, collection detail and grid, completion, settings, rename, membership, reorder, guest reload, and empty and storage-error states. Existing touch, keyboard, history and layout tests cover the state changes. Manual Chrome inspection used 320 × 550 portrait and 560 × 320 landscape viewports. The captured states included hero, schedule, all four Places Quiz steps and results, populated and empty Saved views, collection completion and reorder, guest reload, and a simulated rename write error. Captures are in the local ignored `performance-results/acceptance-manual` directory. Native scrolling brought the landscape schedule trigger above the fixed capsule, and Escape returned focus to the trigger.

## Production comparison

Static files were measured on each production build using per-file Node zlib compression with defaults. This counts every emitted JS and CSS file, including routes and shared code the browser may fetch later.

| Static output | Original raw, gzip, Brotli | Current raw, gzip, Brotli |
| --- | ---: | ---: |
| JavaScript | 665,705 / 211,393 / 182,642 B | 841,877 / 270,657 / 233,822 B |
| CSS | 40,534 / 8,652 / 7,689 B | 45,437 / 9,950 / 8,849 B |

Local logical `src` size is 1,402,121 B versus 182,238 B in the original tree, which kept photo and font assets under `public`. Current `public` is 237,825 B versus 10,925,745 B originally. This includes four WOFF2 fonts, 41 SVGs and the font license. Responsive images now come from bundled WebP files. Local allocated sizes at measurement time were about 390 MiB for `.next` (including 2.2 MiB static, 10.8 MiB server, and 47.4 MiB cache), 616 MiB for `node_modules`, and 596 MiB for the separate local pnpm store used during prior setup. These directory sizes describe local disk usage. The emitted bundle totals and runtime transfers below describe different parts of what reaches a browser.

Cold is the first visit in an isolated browser context. Warm is a repeat document navigation in the same context. Entries are browser-observed bytes for Home, including the document and background prefetch. The current run used the original serial browser profiles and loopback production server. Each value represents one run per profile, so timings indicate the observed run and can vary. WebKit's original image transfer accounting was partial. The current run does not measure the production CDN or physical phones.

| Profile | Cold / warm Home bytes, original → current | Cold / warm LCP, original → current |
| --- | ---: | ---: |
| Desktop Chromium | 705,910 / 22,310 → 342,012 / 21,721 | 60 / 32 → 60 / 20 ms |
| Android Chromium | 705,908 / 22,309 → 342,013 / 21,217 | 60 / 32 → 56 / 20 ms |
| Android Chromium, shaped network and 4× CPU slowdown | 705,910 / 21,812 → 342,032 / 21,720 | 2,992 / 360 → 732 / 184 ms |
| iPhone WebKit emulation | 451,310 / 25,471 → 339,436 / 27,000 B, partial accounting | 64 / 52 → 164 / 40 ms |

Chromium cold Home transfer fell about 52% while warm transfer stayed near 22 KB. Total emitted JavaScript grew about 26%, including newly emitted code for collection reordering. The tested grid and carousel switches made six speculative RSC requests and zero navigation RSC requests per profile. Quiz steps and results stayed in the same document. The throttled run recorded one cold long task and zero Home CLS. WebKit's slower cold LCP is a single lab observation and needs device confirmation.

## Remaining acceptance

1. **Release gate — physical devices pending.** On iOS Safari and Android Chrome, run one cold and one warm EN or RU tour. Verify the 200 ms press and nav-icon handoff, hero docking, image and brand stability, fixed hit targets, safe areas and browser bars in portrait and landscape. Swipe the carousel, scroll the schedule and test Escape or the close action where appropriate. Drag by the collection handle, test ordinary list scrolling, and confirm guest saves, order and completion after reload. Check keyboard dismissal in Collection Settings and Back from Quiz results. Use the [physical-device protocol](mobile-performance-baseline.md#physical-ios-safari-and-android-chrome-protocol) for reproductions.
2. **Low — Figma publishing.** Five live mappings still point at previous sources. Schedule and Google Maps have no returned mapping. The React source map and Bookmark template are current. Updating the published mappings requires the library permissions recorded in the [handoff](../technical/design-system.md#code-connect).
3. **Low — narrow layouts and known lab limits.** At 320 px, Saved rows may split long words as the fixed action targets keep their width. In short landscape viewports, reaching the schedule may require scrolling. Chrome requests the absent favicon. Streamed detail fallback and resolved content can briefly coexist, so visual assertions scope to the active screen. Physical viewport, GPU smoothness, screen-reader announcements and real mobile edge-cache timing remain open.

The loopback web candidate is ready as the development baseline for PWA work. Physical-device sign-off remains required to close mobile release acceptance. The changes remain in the local working tree.
