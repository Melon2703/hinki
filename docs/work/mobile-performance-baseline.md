# Mobile performance baseline

- **Application revision** · `ff161de48ec27f800924ab67304358cc345e5083`
- **Work branch** · `codex/mobile-performance`
- **Purpose** · Establish build, interaction, and runtime evidence before changing the application. Scope covers Phase 1 fixture journeys and the authored schedule. The original deploy observations live in the [mobile browser audit](mobile-browser-audit.md).
- **Environment** · macOS 26.5.2 (25F84), arm64, Apple M4, 16 GB. Node.js 24.3.0, pnpm 11.20.0, Next.js 16.5.0 with Turbopack, Playwright 1.65.2. Production output served with `next start` on loopback.
- **Device coverage** · Playwright device settings on the Mac. Physical iOS Safari and Android Chrome were unavailable. The existing Vercel URL returned HTTP 200. Its exact deployment revision and device behavior were outside the local measurement.

## Reproduce

Run on a checkout whose application source matches the tested revision. Install the dependencies and pinned browsers once per environment.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium webkit
pnpm build
mkdir -p performance-results/build
pnpm exec next analyze --output --snapshot mobile-baseline
pnpm exec next analyze export --snapshot mobile-baseline > performance-results/build/bundle-graph.jsonl
node scripts/performance/build-report.mjs performance-results/build/bundle-graph.jsonl > performance-results/build/sizes.json
pnpm exec playwright test -c playwright.performance.config.ts
find performance-results/runtime -name '*baseline*.json' -print0 |
  xargs -0 node scripts/performance/runtime-report.mjs > performance-results/runtime/summary.json
```

Playwright starts its own production server on port 3211. An existing server on
that port fails startup. On a managed host, browser launches and the binding can
require sandbox approval. The run writes ignored artifacts to `performance-results`.
Save or copy artifacts elsewhere before the next run clears the output.
The build report is best captured before starting the runtime tests because
trace artifacts and Next Image's filesystem cache grow during the tests.

Run only runtime journeys with `pnpm exec playwright test -c playwright.performance.config.ts journeys.spec.ts --repeat-each=3`. Use the same profiles and serial execution in subsequent runs. Open attached Chrome traces in DevTools Performance. Keep those artifacts local or inspect them for sensitive data before sharing. The browser run uses synthetic guest data in a fresh isolated context per test.

## Build output

Disk values use `du -sk` converted to bytes and include allocated blocks.
The checkout total includes installed dependencies, Git metadata, build output,
and artifacts present before the final browser suite, including prior local runs. The tracked total instead sums the
logical size of the Git blobs at the pinned revision. The build output
includes server-side chunks and generated static outputs. Vercel packages the
application independently, so `.next/server` and `.next/cache` do not measure
a Vercel function package.

| Item                                                         |         Bytes |
| ------------------------------------------------------------ | ------------: |
| Total checkout due to local files and installed dependencies | 1,001,811,968 |
| `node_modules`                                               |   640,880,640 |
| 290 Git-tracked blobs                                        |    13,052,267 |
| `.next/static`                                               |       749,568 |
| `.next/server`                                               |     9,904,128 |
| `.next/cache`                                                |    39,231,488 |
| Public PNG, 15                                               |     9,431,372 |
| Public SVG, 70                                               |       857,788 |
| Public TTF, 4                                                |       632,200 |
| Public TXT, 1                                                |         4,385 |

| Static client output | Files | Raw bytes | gzip bytes | Brotli bytes |
| -------------------- | ----: | --------: | ---------: | -----------: |
| JavaScript           |    17 |   665,705 |    211,393 |      182,642 |
| CSS                  |     1 |    40,534 |      8,652 |        7,689 |

Compression columns are offline, per-file Node zlib measurements using default
settings, summed across the output. Runtime transfer uses resource timing.
Only the chunks requested by the browser contribute to that figure.

| Route-specific chunk        | File               | Raw bytes | gzip bytes | Brotli bytes |
| --------------------------- | ------------------ | --------: | ---------: | -----------: |
| Place details               | `31ak_1tj7epel.js` |     5,541 |      2,160 |        1,887 |
| Route details               | `3x_dh9lnek02z.js` |     8,346 |      3,237 |        2,826 |
| Quiz                        | `2l8i_4cym9766.js` |     8,969 |      3,472 |        3,026 |
| Quiz and Quiz detail shared | `09o9t2hvs23fo.js` |     4,894 |      2,009 |        1,708 |
| Saved                       | `3gnakrlqux94e.js` |    23,529 |      7,892 |        6,958 |
| Catalog and library shared  | `0axodwu83wmr3.js` |    38,746 |     14,363 |       12,545 |

Turbopack exports a five-chunk bootstrap group shared across the locale
routes. Home, Places and Routes have five additional client JS/CSS references
in the analyzer graph. Place and route detail add their respective detail
chunk. Saved adds the library chunk. Quiz adds a Quiz chunk and a shared Quiz
detail chunk. Quiz place and route details reuse the corresponding detail
chunk plus the shared Quiz detail chunk. The build script records each filename
and route membership, including framework error routes. Those are analyzer
references and can include resources fetched later. See the runtime artifact for
resource URLs requested on each run.

The shared chunk `0axodwu83wmr3.js` includes compiled contributions from
`mock-catalog.ts` (4,785 bytes) and `editorial/olya-samtskhe.ts` (3,155 bytes)
according to the analyzer's client parts. It includes bookmark and collection
code that references the catalog. The output also contains the Stone Arch
label. These figures are analyzer attributions within a chunk. They are not
download sizes for independent files. The exported graph is the source for
module membership and analyzer-estimated compression.

## Runtime and comparison method

The desktop profile uses Playwright Desktop Chrome. The Android profile uses
Pixel 7 settings with touch and DPR 2.625, and the iPhone profile uses iPhone
13 settings with touch and DPR 3. The additional Android profile sets CDP
latency to 150 ms, downstream 1,600 Kibit/s, upstream 750 Kibit/s, and 4× CPU
slowdown. WebKit runs with its normal CPU and network. Browser and profile
settings are recorded in the artifacts.

Cold Home starts in a fresh browser context. Warm Home performs a second
ordinary navigation in that same context. Both wait for visible nav artwork
and settle for 2.5 seconds. Cold here describes the client context. The
production server, OS cache, and optimized-image cache can remain warm.
The scripted tour begins after Warm Home and leaves ordinary browser caching
enabled. It logs actual request events including documents and RSC prefetches.
Resource Timing reports browser-observed transferred and encoded bytes, while a
zero transfer size can indicate cache reuse or an unavailable measurement. The
initial two document requests are expected. Extra document requests are a test
failure.

The journey covers Home, Places, Routes, Quiz, Saved, place and route details,
bookmarking and visiting, native smooth scrolling of the carousel track, both layout
switches, a complete places quiz, collection creation and membership edits,
reordering and schedule open/close. Chromium Android uses a native injected
touch drag on the collection. Desktop and WebKit exercise keyboard ordering.
The scripted carousel scroll starts from the DOM and exercises the browser
scroll and snap path. Use the physical protocol below for finger swipes and
the iPhone collection drag path.

The metrics use the final observed LCP candidate, the largest CLS session
window excluding recent input, browser-reported Long Tasks when supported,
and the maximum observed Event Timing interaction where IDs are available.
The last value is a lab sample and is not field INP. The Chromium trace
preserves per-step JS, style, layout, paint and frame event summaries. Named
JS events can nest, so their duration sum is an indicator of activity and
does not represent exclusive CPU time. Frame event counts should be read
alongside the raw compositor track on the same Chrome version. Missing
browser support is reported as unavailable.

For subsequent changes, first repeat the unchanged revision at least three
times and compare the median and range for each profile and each cache
condition. Record build ID, device descriptor, browser version, power state,
and network settings. Use the same host, single worker, and action sequence.
Compare cold and warm TTFB/LCP, transferred bytes by type, RSC count by step,
first and repeated animation traces, and unexpected document loads. Run
interaction assertions unchanged and inspect the failure artifacts.
Only use real-device evidence to close physical touch and animation defects.

## Physical iOS Safari and Android Chrome protocol

1. Use a preview URL pinned to the candidate and record its deployment ID and
   commit. Use a test device or a fresh test browser profile with fixture data.
   Record device model, OS and browser version, viewport/orientation, display
   refresh rate if known, battery/power-saving state, network and locale.
2. Connect iPhone to a Mac. Enable Safari Web Inspector on iPhone and developer
   features on macOS. Select the phone and tab in Safari's Develop menu. Use
   Timelines for JavaScript, layout/rendering and frames, Network for resource
   requests, and Console with preserved messages. Save the recording and HAR
   where the installed Safari supports those exports. Otherwise save the
   selected timeline and network table or screenshots with timestamps.
   [WebKit remote inspector](https://webkit.org/web-inspector/enabling-web-inspector/).
3. Enable USB debugging on the Android test phone. Connect over USB and inspect
   the page from `chrome://inspect/#devices` on the host. Record Performance
   with interactions and frame tracks, enable Preserve log in Network and
   Console, and export sanitized HAR and the saved performance recording.
   Keep DevTools screencasting off during timing runs.
   [Chrome remote debugging](https://developer.chrome.com/docs/devtools/remote-debugging),
   [Chrome HAR export](https://developer.chrome.com/docs/devtools/network/reference/).
4. Run a cold pass after clearing website data for the test origin in a
   disposable test profile. Run the immediate warm pass without clearing any
   cache, then repeat both three times. Use Wi-Fi and one constrained connection
   or documented network conditioner. Record whether the tools disable browser
   cache. Keep the test action timing comparable.
5. Run the complete automated journey by hand. Also cover browser Back and
   Forward, a fast double tap on the route switch, fast taps across navbar
   controls, and a tap near the capsule edge at the shortest available viewport.
   Swipe the carousel, scroll into and out of docked place actions, and drag a
   collection item. Cancel a gesture with a system interruption or a competing
   scroll and check that the gesture never opens a place or commits a reorder.
   Repeat with system Reduce Motion. Repeat the short-screen case with the
   address bar expanded and collapsed and in landscape. Record expected and
   actual destinations and stop order.
6. On a separate run, record the device screen at native refresh when possible,
   or with a second camera to show finger placement. Mark the action timestamp
   in the notes. Compare launch, transition start, visual flashes and final
   state with the inspector records. Screen capture and console instrumentation
   can change timing, so pair the recording with an uninstrumented pass.
7. For touch diagnostics, use the read-only event logger below in the inspected
   console. Use it only in the separate diagnostic pass. Invoke its returned
   stop function after reproduction and export logs with any user data removed.

```js
const stopHinkiTouchLog = (() => {
  const events = [
    "pointerdown",
    "pointerup",
    "pointercancel",
    "touchstart",
    "touchend",
    "touchcancel",
    "click",
    "popstate",
    "pagehide",
  ];
  const log = (event) => {
    const target =
      event.target instanceof Element
        ? event.target.closest("a, button, article, li")
        : null;
    const x = event.clientX ?? event.changedTouches?.[0]?.clientX;
    const y = event.clientY ?? event.changedTouches?.[0]?.clientY;
    const hit =
      x === undefined
        ? null
        : document.elementFromPoint(x, y)?.closest("a, button, article, li");
    console.info("hinki-touch", {
      ms: Math.round(performance.now()),
      type: event.type,
      trusted: event.isTrusted,
      pointerType: event.pointerType,
      path: location.pathname,
      x,
      y,
      target: target?.localName,
      hit: hit?.localName,
      pathname: target?.pathname,
    });
  };
  for (const name of events)
    window.addEventListener(name, log, { capture: true, passive: true });
  return () =>
    events.forEach((name) => window.removeEventListener(name, log, true));
})();
```

Archive the revision, profile and steps alongside each trace, HAR and recording.
Strip cookies, authorization headers, tokens, personal data, and unrelated
tab URLs before sharing. The expected handoff has enough data to match the
first bad frame or navigation to the corresponding touch and request.

## Measured runtime

Production build ID `tXHZkUgdGXSFMZg7ZoWXs`. Final serial run on
2026-12-06 used Chromium 159.0.8154.6 and Playwright WebKit 27.2.
Each profile has one measured tour in the final run. Values are laboratory
observations on loopback, rounded where appropriate.

| Profile (CSS viewport, DPR)                                        | Cold / warm LCP | Cold / warm TTFB | Cold / warm observed bytes | Cold / warm CLS | Cold long tasks |
| ------------------------------------------------------------------ | --------------: | ---------------: | -------------------------: | --------------: | --------------: |
| Desktop Chromium (1280 × 720, 1)                                   |      60 / 32 ms |     2.5 / 4.0 ms |           705,910 / 22,310 |      <0.001 / 0 |               0 |
| Android Chromium (412 × 839, 2.625)                                |      60 / 32 ms |     1.9 / 4.7 ms |           705,908 / 22,309 |           0 / 0 |               0 |
| iPhone WebKit (390 × 664, 3)                                       |      64 / 52 ms |     2.0 / 4.0 ms |           451,310 / 25,471 |     unavailable |     unavailable |
| Android Chromium with 4× CPU and shaped network (412 × 839, 2.625) |  2,992 / 360 ms | 151.1 / 150.6 ms |           705,910 / 21,812 |           0 / 0 |       1 (53 ms) |

WebKit reported zero Resource Timing bytes for the cold image entries while
still recording image requests. Its transfer totals are partial and cannot be
used to infer lower network usage than Chromium.

| Profile                    | All request events | RSC / prefetch | Failed request events | Observed bytes across documents | Max sampled interaction |
| -------------------------- | -----------------: | -------------: | --------------------: | ------------------------------: | ----------------------: |
| Desktop Chromium           |                350 |      130 / 117 |                     0 |                       1,770,443 |                   40 ms |
| Android Chromium           |                352 |      132 / 119 |                     0 |                       2,299,605 |                   40 ms |
| iPhone WebKit              |                469 |      131 / 118 |                     0 |               807,874 (partial) |                   24 ms |
| Android Chromium throttled |                335 |      114 / 100 |            20 aborted |                       2,128,989 |                   40 ms |

Request events include the five documents plus fetch, script, CSS, image
and font requests. They include requests satisfied from cache and count
aborted requests. The most recent snapshot per document contributes to
observed bytes. Eight throttled aborts were identified as RSC prefetch.
The journeys still reached Home, and the final runs had no captured console
warnings, errors, or hydration errors. Each profile issued seven RSC prefetches
during the combined grid and carousel transitions. The raw network entries
identify each URL and status. The quiz's three navigations are visible as
separate documents, with a snapshot from each document in the JSON.

| Chromium trace window   | Profile           | JS event duration sum |    Style |  Layout |   Paint | Dropped frame events |
| ----------------------- | ----------------- | --------------------: | -------: | ------: | ------: | -------------------: |
| Cold Home               | Android normal    |               24.9 ms |   2.0 ms |  5.1 ms |  1.0 ms |                    0 |
| Cold Home               | Android throttled |              105.8 ms |  11.2 ms | 27.0 ms | 15.5 ms |                    0 |
| Grid and carousel       | Android normal    |               11.5 ms |  34.3 ms |  4.5 ms |  6.3 ms |                    0 |
| Grid and carousel       | Android throttled |               25.6 ms | 100.9 ms | 16.9 ms | 18.3 ms |                    0 |
| Schedule open and close | Android normal    |               15.2 ms |   9.2 ms |  2.1 ms |  3.3 ms |                    0 |
| Schedule open and close | Android throttled |               40.2 ms |  19.1 ms |  7.0 ms |  9.8 ms |                    0 |

Frame event counts apply to the selected trace windows. Raw unthrottled desktop
and Android traces each included three DroppedFrame records elsewhere in the
tour. Neither result establishes device GPU smoothness.

## Defect register

| Priority | Status               | Evidence and next comparison                                                                                                                                                                                                                                                                                                                                                                                     |
| -------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| High     | Reproduced           | At 320 × 560, the fixed navigation takes the center tap intended for the Routes card title. The strict hit test fails in Chromium and WebKit. Use the same point and repeat on a short physical viewport with expanded browser controls. See [shell styles](../../src/app/globals.css#L141).                                                                                                                     |
| High     | Reproduced           | The three quiz form submissions each produce a full document request in all profiles. The existing GET form explains the behavior. The strict no-extra-document assertion stays red and the baseline captures metrics across the document boundaries. Compare the document count, bytes, and visual continuity in a later approved optimization. See [quiz form](../../src/app/%5Blocale%5D/quiz/page.tsx#L364). |
| Medium   | Reproduced           | RSC prefetch continues during a local route view switch. The runtime attachment records URL variants, response status, and prefetch headers. Compare the same fixture route with selective prefetch changes and keep return-stop behavior. See [route stop links](../../src/features/catalog/route-stops.tsx#L123).                                                                                              |
| Medium   | Suspected on devices | The historical audit observed uneven desktop-host frame cadence during carousel/grid switching. The baseline profiles Chromium rendering and preserves raw traces. It leaves actual phone frame pacing and the cause of intermittent schedule stutter open. Capture first/warm opens and compare against the same device conditions.                                                                             |
| Medium   | Reported on devices  | The cancelled touch probe passed in Chromium and tested navigation clicks stayed client-side. Physical click-through, Safari gesture cancellation, and flashes outside the sampled flows remain open. Follow the separate remote touch and screen recording protocol before changing the behavior.                                                                                                               |

The approved 200 ms press feedback remains part of the flow. Evaluate work
within each animation and document transition separately from that timing.

## Verification and artifacts

The test suite has strict assertions for the short-screen Routes hit target
and for no extra document loads. On this baseline the suite is expected to
return a nonzero exit status. The measurement artifacts still write when those
assertions fail, so run the summary command afterward. The no-document
assertion records a performance target beyond today's expected implementation
of the quiz form. All user-facing journey assertions still ran through the
return to Home.

| Command                                                                                                                     | Result                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm build`                                                                                                                | Passed. Production App Router build with Turbopack.                                                                                                                                                                                                                               |
| `pnpm exec next analyze --output --snapshot mobile-baseline` and `pnpm exec next analyze export --snapshot mobile-baseline` | Passed. Saved snapshot and exported an 11-route graph.                                                                                                                                                                                                                            |
| `node scripts/performance/build-report.mjs performance-results/build/bundle-graph.jsonl`                                    | Passed. Generated per-file and per-route sizes.                                                                                                                                                                                                                                   |
| `pnpm check`                                                                                                                | Passed. ESLint, Prettier, Next type generation and TypeScript.                                                                                                                                                                                                                    |
| `pnpm test:unit`                                                                                                            | 11 passed.                                                                                                                                                                                                                                                                        |
| `pnpm test:e2e`                                                                                                             | 33 passed with Chromium 159.                                                                                                                                                                                                                                                      |
| `pnpm test:visual`                                                                                                          | Four passed against existing screenshots.                                                                                                                                                                                                                                         |
| `pnpm exec playwright test -c playwright.performance.config.ts`                                                             | 13 passed, seven failed, two skipped. The seven failures were three short-screen hit tests and four journey assertions on extra quiz documents. Native cancellation was skipped on Desktop Chromium and WebKit because the available injected cancellation is Chromium touch CDP. |

The local host used `PLAYWRIGHT_BROWSERS_PATH=/private/tmp/hinki-mobile-browser`
for the pinned browser download and test commands. Two initial launches located
an older Chromium cache and failed before a browser opened. Installing the
version pinned by Playwright fixed that setup issue. Later measurements started
the production server explicitly through Playwright.

Build and runtime artifacts are ignored by Git. The working set includes the
JSONL analyzer graph, `sizes.json`, one `baseline.json` per profile, the
combined runtime summary, and the compressed Chromium timeline for each
Chromium profile.

## Runtime and data optimization

The fresh baseline used application revision
`8b753e7886cb16fd4ac26c18e564213b6b375d26` (build `OAfkSJkBaVU0kwRwyTrK1`).
The final candidate was built from the working tree (build
`xw2Qy5EJHyxvY5dM46Yxg`). Both ran three serial English fixture journeys
against loopback on Apple M4 and macOS 26.5.2. The existing `android-throttled`
profile used a 412 × 839 Pixel 7 viewport, 2.625 DPR, touch, 4× CPU slowdown,
150 ms latency and 1,600/750 Kibit/s down/up. The host ran cached Chromium
156.0.8078.4 with Playwright 1.65.2 after the pinned browser installation ran
out of disk space. These are emulated results. The original audit runs remain
historical because the application revision, browser and journey differ.
The journey now waits for mounted stop cards and follows the current Quiz
and collection reorder controls. Both builds used that same sequence.

### Production comparison

Medians are shown with the three-run range where it varied. Transferred bytes
include the browser-reported overhead. Request counts come from Playwright
request events and can include cache hits and cancellations.

| Measurement                                                   |                    Baseline |                   Candidate |
| ------------------------------------------------------------- | --------------------------: | --------------------------: |
| Cold Home LCP                                                 |            676 ms (676–680) |            708 ms (708–744) |
| Warm Home LCP                                                 |            184 ms (184–188) |            184 ms (184–188) |
| Cold Home total transfer                                      | 339,277 B (339,276–339,277) | 341,784 B (341,768–341,786) |
| Warm Home total transfer                                      |    21,082 B (21,081–21,586) |    21,713 B (21,208–21,714) |
| Cold Home JS started before the first prefetch                |                   151,406 B |                   143,124 B |
| Cold Home JS including background prefetch                    |                   179,068 B |                   181,450 B |
| Warm Home JS                                                  |                         0 B |                         0 B |
| Full journey JS transfer                                      |                   225,094 B |                   228,443 B |
| Full journey requests                                         |               161 (161–162) |               165 (164–165) |
| Full journey RSC requests                                     |                  64 (64–65) |                  65 (64–65) |
| Full journey speculative RSC requests                         |                  59 (59–60) |                  60 (59–60) |
| Unexpected document navigations                               |                           0 |                           0 |
| Browser long tasks, cold Home / warm document through journey |                       1 / 0 |                       1 / 0 |

Both builds performed exactly two deliberate document loads. Places and Home
revisits issued zero new requests. The grid and carousel switches produced
zero navigation RSC requests and five to six speculative requests for
visible stop links, depending on when viewport prefetch ran. The Quiz issued
one navigation RSC request on entry and two result-link prefetches. Answers
and result submission progressed locally. The duplicate-looking RSC
pathnames sampled for Stone Arch used distinct request signatures. The
candidate used up to two more aborted fetches across a tour (baseline 15–16,
candidate 16–17). Both builds reported no browser errors. No fetch or cache
policy change was justified by these observations.

### Local storage and rendering

A temporary probe counted reads of the four guest keys, while the React
DevTools commit hook counted committed function work for bookmark and visit
controls. The hook recognizes the shared control wrapper. These counts
describe this fixture and action sequence.

| Interaction or scope                      | Storage reads, baseline → candidate | Control renders, baseline → candidate |
| ----------------------------------------- | ----------------------------------: | ------------------------------------: |
| Enter Places and open the first detail    |                              42 → 3 |                               14 → 14 |
| Save, open Saved, reopen detail and visit |                              34 → 9 |                                 6 → 6 |
| Revisit Places and bookmark two items     |                             119 → 3 |                               39 → 15 |
| Create a collection and add more places   |                             92 → 24 |                                 6 → 6 |
| Reorder and remove collection items       |                              12 → 2 |                                 0 → 0 |
| Full journey                              |                            378 → 57 |                               98 → 74 |

The previous subscriptions read storage per consumer and decoded the same
mark list on each control render. Each store now shares one decoded
snapshot, refreshes on relevant cross-tab changes and publishes successful
same-tab writes directly. Each mark control subscribes to its own boolean.
Mutations still check current storage, including revision checks and
failure paths. Existing formats and the distinction between hydration
pending and storage unavailable are preserved. Completion remains derived
from visit marks.

### Bundles, cache and scroll

- The baseline Home client-reference manifest listed `Bookmark`. Home and
  the locale layout imported shell components through catalog presentation,
  and the client error boundary also imported presentation and catalog data.
  The shared shell now imports artwork and layout markup directly. The
  candidate Home manifest omits `Bookmark` and its initial chunks omit the
  Stone Arch fixture. Normal RSC prefetch still stages catalog code, taking
  the full journey transfer up by 3,349 B. The split reduced the first
  script wave by 8,282 B. The lab did not show an LCP improvement.
- The 95,839 B raw drag-and-drop chunk was requested only when mounting the
  collection editor in all six runs. Home, Places, Routes, Quiz and ordinary
  Saved navigation ran without it. Home, list routes and Saved shells are
  prerendered. Query-dependent details and Quiz are served on demand.
- Next.js 16.5.0 sets the experimental dynamic client router stale time to
  300 s in this app. This is distinct from the sampled public `/mimi/home.svg`
  HTTP max-age of 300 s and from persistent guest storage. The sampled hashed
  WebP derivative advertised public immutable caching, as did hashed JS.
  Quiz document and RSC responses advertised private, no-store. The Saved
  shell is public HTML and hydrates each browser's local data. Cache settings
  remain appropriate for these boundaries.
- Place docking uses an IntersectionObserver. Carousel geometry is measured
  on layout/resize or explicit movement. Its scroll callback reads
  `scrollLeft` and only updates when the nearest stop changes. Geometry reads
  for bookmark press feedback occur on activation. The trace found no
  qualifying long task in these interaction steps. Native scroll, snapping,
  transition behavior and collection drag and drop retain their current
  implementations.

### Verification

- The production build, lint, formatting and type checks passed. All 11
  unit tests and all 27 production end-to-end tests passed on the candidate's
  cached Chromium profile. The guest regressions cover reload persistence,
  quota errors, collection rollback, and live cross-tab bookmarks, visits,
  routes and collections including storage clearing.
- The six Android navigation checks passed, including rapid navbar taps,
  touch cancellation, reduced motion and route view Back/Forward. Focused
  probes confirmed the 200 ms catalog press before navigation, optimistic
  Quiz selection while its RSC response was delayed, and preservation of
  both the reorder draft and a newer stored collection revision.
- The broader Android press suite had the same 11 failing cases and three
  passing cases on both builds. Several tests still wait for the old
  `data-press-animation` marker or a native Quiz GET. This maintenance
  leaves the existing press implementation and those broader cases outside
  the storage and bundle changes.
- The ignored `performance-results/runtime-05-final-baseline` and
  `performance-results/runtime-05-final-candidate` directories contain the
  three trace and request records per build. The temporary probe sources and
  verification logs are under `performance-results/runtime-05-probes`.
  Physical-device touch and GPU behavior were outside this lab run.
