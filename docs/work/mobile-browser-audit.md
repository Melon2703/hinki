# Mobile browser audit

Audit date 2026-12-05. Target [Vercel preview](https://mimi-sand.vercel.app/en). The scope covers the English home, Places,
Routes, and the authored day-trip detail. Runtime observations describe the
deployed preview. Source links point to the matching implementations inspected
in the local checkout.

## Findings

| Priority            | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Source                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| P0 · Home layout    | At 320 × 560 CSS px, the navigation capsule occupies y=467–529 and the Routes heading y≈468–496. A hit test at the heading center reaches the capsule in Chromium and WebKit. The card can be reached after scrolling. At 390 × 650 the heading and description are tappable, with the lower 21 px of the card behind the capsule. At 1440 × 900 the card ends at y=578 and the capsule begins at y=807. No root horizontal overflow appeared at these sizes.                                                                  | [Shell and capsule](../../src/app/globals.css#L19), [home cards](../../src/app/globals.css#L84)                                    |
| P0 · Home loading   | In one cold Chrome DevTools trace at 390 × 664, 3× DPR, Slow 4G and 4× CPU slowdown, LCP was 3,915 ms and CLS was 0.00. The LCP candidate was the decorative flower SVG. The request queued at 1,566 ms, roughly 1,003 ms after first byte, with low initial priority. Request completion took a further 2,308 ms from queueing in the LCP breakdown. In WebKit, the first screenshot showed the cards' text and backgrounds while the wordmark and navigation icons were still absent. All 12 images rendered after settling. | [Shared artwork](../../src/components/art.tsx#L4), [shared flower and navigation](../../src/features/catalog/presentation.tsx#L16) |
| P1 · Catalog images | At 390 CSS px and 3× DPR, the first Places photos have 330 CSS px slots. Chromium and WebKit selected the 1,200 px source. Chrome downloaded three distinct WebP responses totaling 783,214 bytes. At 320 CSS px and 3× DPR, WebKit selected 1,080 px for 260 CSS px slots. The current `sizes` declaration describes a wider slot, and the optimizer resizes the full photo before the browser crops it.                                                                                                                      | [Scenery](../../src/features/catalog/presentation.tsx#L102), [photo slot](../../src/app/globals.css#L194)                          |

Chrome observed matching encoded resource totals on the home page in the desktop
and mobile configurations. The page accounted for approximately 702 KB,
including 153 KB of JavaScript, 146 KB of Poppins TTF fonts and 123 KB for the
three card SVGs alone. Each of those SVGs embeds raster grain as a data URL. The
main HTML response was approximately 3.7 KB. These figures include background
prefetch observed by the time of inspection.
[Font declarations](../../src/app/globals.css#L381),
[grain generator](../../scripts/design/generate-film-grain.mjs#L72).

The route detail opened, its carousel-to-grid switch updated the view and URL,
and the schedule opened and closed in WebKit. WebKit logged prefetch errors
during a sequence of hard navigations with some requests cancelled. In a
separate idle home load followed by a normal touch on Places, the observed
prefetches returned 200 with `text/x-component`. This does not establish a
server-side CORS defect. The route transition and backdrop blur were not profiled
on phone GPUs.

## Repair and verification

1. **Reserve visible space for navigation on short screens.** Keep the approved
   capsule and test a compact Home layout or a content scroll area that ends above
   the capsule. Derive the content clearance and masking from one measured
   navigation height, offset and safe-area inset. Decide with the owner whether
   the simulated home indicator belongs in browser content. Keep automatic
   safe-area insetting unless the approved design requires edge-to-edge display.
   If edge-to-edge is needed, test `viewport-fit=cover` with all four safe-area
   insets. Use a stable `svh` minimum where toolbar movement should leave the
   layout stable and reserve `dvh` for UI that should follow available height.
   Verify the capsule and Routes hit targets at short, tall and landscape
   sizes, with the address bar expanded and collapsed.
   [Navigation capsule Figma component](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=56-1086),
   [WebKit safe areas](https://webkit.org/blog/7929/designing-websites-for-iphone-x/),
   [WebKit viewport units](https://webkit.org/blog/12445/new-webkit-features-in-safari-15-4/).
2. **Make the first screen usable sooner.** Load the wordmark and visible
   navigation icons eagerly. Reduce artwork bytes before prioritizing the current
   LCP candidate. Try a compact grain encoding or shared texture that preserves
   the approved look. If the optimized flower remains the LCP candidate, compare
   eager loading and high fetch priority for that element alone. Compare
   WOFF2 subsets with the current Poppins files and verify EN/RU fallback metrics.
   Compare cold and warm runs with the same CPU and network settings.
   [Chrome LCP guidance](https://web.dev/articles/optimize-lcp/).
3. **Serve images for the actual slot.** Give list cards, route stop cards and
   detail heroes their own slot widths. Evaluate list-specific crops before
   encoding. A local Sharp experiment at WebP quality 75 center-cropped the same
   three sources to 990 × 318 px for 3× DPR and produced 227,750 bytes in total
   (71% below the live 1,200 px set). At 660 × 212 px for 2× DPR the total was
   109,638 bytes. These are encoder output sizes. Verify crop, sharpness and
   actual transfer in the browser before applying the variants.
   [Next.js Image sizes](https://nextjs.org/docs/app/api-reference/components/image#sizes).
4. **Keep the approved 200 ms press feedback.** Measure tap feedback and the
   subsequent view or navigation separately. See the follow-up findings below.

## Release evidence

Run layout and hit-testing checks in Chromium and WebKit. Keep the existing
390 × 844 snapshots as the standard-height reference and add a short-screen
case. The current end-to-end project uses Desktop Chrome, and the visual suite
overrides the viewport and uses 1× DPR.
[End-to-end config](../../playwright.config.ts),
[visual config](../../playwright.visual.config.ts).

Test a physical iPhone in Safari and Chrome and an Android phone in Chrome.
Cover address-bar movement, safe areas, orientation, opening and scrolling the
schedule, navigating back from detail, and reduced motion. Repeat cold and warm
loading for EN and RU. The lab trace is a single observation. The project
requires public LCP ≤2.5 s at the 75th percentile when enough real data is
available. This URL had no CrUX data in the Chrome trace.
[Delivery checks X05 and X08](../technical/quality-delivery.md#minimal-experiments--decision-gates).

## Follow-up on animation and repeated loading

Audit date 2026-12-06. The owner confirmed the 200 ms press animation before
navigation is intentional. Preserve the timing. The interaction trace and frame
samples below measure different stages of the interaction.

### Animation smoothness

Playwright sampled `requestAnimationFrame` intervals around the layout and
dialog transitions. This measures main-thread frame callback cadence on the
test computer. Device GPU presentation requires an on-device recording.
Each column shows the longest interval in the sampled animation window.

| Browser profile                                                  | First carousel → grid | Return to carousel | Repeat grid | First schedule open | Repeat schedule open |
| ---------------------------------------------------------------- | --------------------: | -----------------: | ----------: | ------------------: | -------------------: |
| Desktop Chromium, 1440 × 900                                     |                133 ms |              17 ms |       17 ms |              117 ms |                17 ms |
| Mobile Chromium, 393 × 740, CPU 1×                               |                 33 ms |              17 ms |       17 ms |               17 ms |                17 ms |
| Mobile Chromium, 393 × 740, CPU 4× slowdown                      |                 33 ms |              33 ms |       33 ms |               50 ms |                17 ms |
| Mobile Chromium, 393 × 740, CPU 4× slowdown, repeat with tracing |                 50 ms |              33 ms |       33 ms |               17 ms |                17 ms |
| Mobile WebKit, 390 × 740                                         |                 64 ms |              27 ms |       19 ms |               19 ms |                18 ms |

These are individual lab runs with an unthrottled network. Both 4× Chromium
runs showed a 33 ms gap on warm switches without network requests. The
1× mobile Chromium run reached 17 ms on the warm switches. This reproduces a
rendering or scheduling component independent of network transfer. First-open
schedule results varied across runs. In a separate Chrome trace at 390 × 740 and 4× CPU
slowdown, DevTools reported 86 ms and 53 ms for the two switch interactions.
That metric is the time to the next paint. Frame cadence across the full
transition is measured separately.
[Chrome frame and rendering guidance](https://developer.chrome.com/docs/devtools/performance/reference).

The route switch starts a native View Transition, replaces the layout in
`flushSync`, and gives each of the five stop cards and each of the three
navigation layers a named snapshot. The carousel and grid render different
child trees inside each card. The first grid switch also requests its new
21 KB switch icon and starts background Next.js fetches. This confirms work
overlapping the transition. The individual contribution of the network,
snapshot capture and layout needs a controlled comparison.
[Route switch](../../src/features/catalog/route-stops.tsx#L81),
[card variants](../../src/features/catalog/presentation.tsx#L135),
[navigation snapshots](../../src/app/globals.css#L1268),
[View Transition snapshot behavior](https://developer.chrome.com/docs/web-platform/view-transitions/same-document).

The first schedule opening requests the close icon inside the dialog.
A first-open stall appeared in Chromium. WebKit did not reproduce a
comparable gap in this run. The backdrop animates over a blur and opening the
dialog changes document overflow. Measure those two mechanisms separately
on iPhone and Android. In the samples that crossed the place-action docking
threshold, callback intervals stayed within 17–19 ms. The scroll handler and
geometry reads remain candidates if a real-device swipe reproduces a hitch.
[Schedule component](../../src/features/catalog/route-schedule.tsx#L20),
[schedule backdrop](../../src/app/globals.css#L1341),
[place scroll handler](../../src/features/catalog/place-actions.tsx#L37).

### Repeated loading

- **Viewport prefetch across platforms.** The desktop Chrome run issued 12
  RSC prefetch requests from Home, nine on entering Places and seven more while
  scrolling Places. Chrome identified them by the `next-router-prefetch`
  header. Mobile Chromium showed 12, eight and seven. Mobile WebKit initiated
  11, eight and seven requests with `_rsc`. The immediate Home → Places revisit
  used the client router cache in all three profiles. Ordinary navigation used client-side routing throughout this sequence.
- **Prefetch for a local view toggle.** The first carousel → grid switch starts
  six prefetches. One is for the reverse view switch and five are for stop links
  with new `view=grid` parameters. The view switch itself updates history
  and React state locally. The six responses were about 4.7 KB on the wire
  in each Chrome run. They were `text/x-component` responses with
  `private, no-store` caching semantics in the sampled requests. The
  switch issued no additional requests on the immediate warm repeats.
- **On-demand route data and media.** Opening Stone Arch from the grid and
  returning through the in-app Back link each fetched RSC again even though
  prefetch had already run. The actual path uses query parameters. Verify the
  current router behavior for those query variants and separate reusable public
  place content from return context. On a hard navigation to the authored
  route, 17 image requests returned 304 in both Chrome profiles. A 304 reused
  the cached body after a network round trip. Sampled public SVG and Next Image
  responses advertised `public, max-age=0, must-revalidate`.
  [Place URL inputs](../../src/app/%5Blocale%5D/places/%5Bslug%5D/page.tsx#L5),
  [Next.js prefetch behavior](https://nextjs.org/docs/app/guides/prefetching),
  [Next.js public asset cache](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder).

### Follow-up repair order

1. Set `prefetch={false}` for the local route-view link while preserving
   its href, history behavior and no-JavaScript fallback. Test a selective
   prefetch policy for catalog and stop links, keeping useful prefetch for top
   navigation. Compare the scroll request count and tap-to-content time under
   the same network profile. Target zero speculative requests for the view
   toggle itself. Preserve approved navigation and the return stop.
2. Make the switch and dialog icons available before their first animation.
   Test warmed icon assets and stable card image nodes separately. Compare a
   candidate that keeps the layout motion and limits snapshots to the visible
   moving cards, while retaining the navigation stacking verified by the
   existing test. Record first-run and warm frame cadence, compositor frames,
   and image readiness at animation boundaries.
   [Existing transition test](../../tests/e2e/browse-save.spec.ts#L70).
3. Version the URLs of immutable public media before adding long browser cache
   lifetimes. Keep revalidation for mutable URLs and preserve existing private
   cache controls. Compare actual 200/304 counts and bytes across revisits.
4. Profile schedule first-open and swipe/dock on physical Safari, Chrome iOS
   and Chrome Android. For schedule, compare the initialized dialog with and
   without the backdrop blur as a diagnostic experiment. Validate the
   approved appearance before choosing a production treatment.

## iPhone 16 Pro verification

The owner observed the symptoms in Safari and Chrome on an iPhone 16 Pro.
The desktop-browser lab samples above cannot establish the phone's frame cadence
or identify the cause of a specific flash. Use Safari's remote Web Inspector to
capture Layout & Rendering and Frames on the phone, with a screen recording to
identify the affected transition. Compare the first interaction and three warm
repeats. Record the iOS version, browser, viewport height and whether the address
bar is expanded. [WebKit remote inspection](https://webkit.org/web-inspector/enabling-web-inspector/).

| Symptom | Test on the phone | Evidence to capture |
| --- | --- | --- |
| Tap through navigation | Scroll a linked card behind the bottom mask. Tap the capsule link, the space between links, and the opaque mask below it. Repeat during a route view switch. | Record the tap coordinates, effective hit target and resulting URL. Distinguish a navbar intercepting a card tap from masked content receiving a navbar-area tap. |
| Jerky motion | Toggle carousel and grid, then open and close the schedule. Keep the approved press feedback in all comparisons. | Compare misses in the Frames timeline, the work in each long frame and the animation duration. Isolate route snapshots and schedule blur in separate comparison builds. |
| Flash | Go Home → Places → place detail → Back, then repeat warm. Also repeat a local carousel ↔ grid switch. | Align the visible bad frame with asset readiness, navigation commit and paint. Separate an empty app frame from an icon appearing late or an intentional crossfade. |

The white area immediately below the capsule is a separate fixed overlay with
`pointer-events: none`. It can visibly cover a link while leaving that link
eligible for hit testing. This is distinct from the short-viewport interception
reproduced above. Confirm the user's exact tap coordinates on the phone.
[Navigation cutoff](../../src/app/globals.css#L36).

## Reported button and tab interactions

The owner identified the button press animation and taps on navigation icons as
the affected interactions. The carousel/grid measurements above cover a
different animation.

- **Button presses.** CSS scales the pressed control, then a capture-phase
  click handler reads its computed scale, cancels the CSS transition and starts
  a Web Animation. For controls that navigate or opt into the delay, it
  replays the click after the animation finishes. On the physical phone,
  compare pointer-down to pointer-up, the CSS-to-JavaScript handoff, and action
  commit separately. Use a local button action and a navigating button.
  Preserve the approved 200 ms feedback while testing one animation owner.
  [CSS](../../src/app/globals.css#L1025) · [Click handler](../../src/components/press-feedback.tsx#L65).
- **Tab flashes.** HTTP inspection of deployed English Home and Places
  confirmed distinct active and inactive SVG URLs, all with
  `loading="lazy"`. The navbar starts its link-scale animation immediately
  and hands off to the destination icon at pathname commit. Compare a first
  visit and a warm revisit on iPhone. Capture the outgoing and incoming icon
  geometry, destination image readiness and the first affected paint. Compare
  preloading both icon states with stabilizing the navbar across page changes
  in separate trials. The current evidence establishes an asset-load dependency,
  with the exact cause of the visible flash still open.
  [Icon state](../../src/features/catalog/presentation.tsx#L59) · [Animation handoff](../../src/components/press-feedback.tsx#L15).

The runtime work remains a proposed frontend repair. This audit changes no
application code or deployment.
