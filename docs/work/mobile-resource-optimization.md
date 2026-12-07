# 04 · Mobile resource optimization

The baseline is the production build of `bb5a2b54f436e95480d94211a4be6ff8783de64d`
on `codex/mobile-performance` after Figma reconciliation. The
[earlier baseline](mobile-performance-baseline.md) and [preview audit](mobile-browser-audit.md)
provide historical context.

## Font conversion

The locale layout serves the four existing static faces from one `next/font/local`
family. The actual OpenType weights were already 400, 500, 600 and 700. The
conversion preserves those descriptors, the typography tokens, the existing
`swap` behavior and fallback stack, and the [SIL Open Font License](../../public/fonts/Poppins-OFL.txt).

FontTools 4.69.1 with Brotli 1.2.1 ran in a temporary Python environment. Setting
`TTFont.flavor = "woff2"` and saving each original font produced the files below
without subsetting. Decoding each output back through FontTools yielded identical
character maps, horizontal metrics, name records, GDEF/GPOS/GSUB tables, outlines,
and glyph instructions. The WOFF2 container rewrites the TrueType storage tables
and drops the DSIG table. All four faces map 471 code points, including English
letters. None maps Cyrillic, so Russian continues to use the existing fallback
for Cyrillic and Poppins for covered characters.

| Static face | TTF source bytes | WOFF2 source bytes |
| --- | ---: | ---: |
| Regular 400 | 160,316 | 51,564 |
| Medium 500 | 158,576 | 50,792 |
| SemiBold 600 | 157,312 | 51,500 |
| Bold 700 | 155,996 | 51,024 |
| Total | 632,200 | 204,880 |

## Image and SVG audit

The three checked-in WebP photos total 1,190,268 source bytes. Green is 313,152 bytes
at 1200 × 960, rock is 336,816 at 1200 × 960, and water is 540,300 at 1024 × 1280.
The 42 public SVGs total 31,236 source bytes. The scan found no embedded images or
remaining grain asset. The largest SVG is the 2,676-byte detail flower. The shell
keeps the wordmark and both states of the five navigation icons available across
navigation. The nav icons are loaded eagerly.

`Scenery` keeps the first catalog photo and the detail hero eager. The stop
carousel loads its selected cover eagerly and the grid does the same for its
first two tiles. Remaining photos and the 76 px Saved thumbnails use native lazy
loading. Browsers can fetch nearby lazy images before scrolling, and repeated
terrain URLs share requests. The slots and placeholders use the same photos,
crop, quality and layout in both builds.

The browser selected the following candidate widths at 2.625× DPR in Chromium
(Pixel 7, 412 CSS px) and 3× in WebKit (iPhone 13, 390 CSS px). The sample body
sizes below are locally decoded WebP response payloads, before HTTP overhead.

| Slot | Display in CSS px | Chromium URL width | WebKit URL width | Example body |
| --- | ---: | ---: | ---: | --- |
| Places catalog | 330 × 106 | 1080 | 1080 | Rock, 148,608 B |
| Routes catalog | 330 × 154 | 1080 | 1080 | Green, 131,778 B |
| Carousel | 302 × 506 | 828 | 1080 | Rock, 101,122 B at 828 |
| Grid | 158 × 150 | 640, plus a retained 828 | 640 | Rock, 64,226 B at 640 |
| Hero | 390 × 492 | 1080 | 1200 | Rock, 148,608 B or 208,204 B |
| Saved | 76 × 70 | 256 | — | Rock, 11,624 B |

Next's discrete width ladder explains the gap between the slot width times DPR
and the next larger candidate. The portrait water source returned 1024 × 1280
even when 1080 was requested, and accounted for 354,654 body bytes on Places.
A direct Chromium grid load also fetched the 101,122-byte rock carousel variant
before settling on the grid, alongside the expected 640 px variants. The route's
loading boundary can render a carousel fallback before it resolves the query.
The extra variant is confined to the sampled cold grid load. The existing
placeholder behavior and the current image pipeline were retained for this font
pass.

## Caching

The production server returned `public, max-age=31536000, immutable` for hashed
font files and photo imports. Optimized variants for those imports returned
`public, max-age=315360000, immutable` and `Vary: Accept`. The optimizer exposed
both `MISS` for newly generated variants and `HIT` for subsequent server
requests. The ordinary browser revisit transferred zero font, photo and SVG
bytes in the sampled Chromium runs. Public `/mimi/` SVGs retained
`public, max-age=300`. The first client transition to Places fetched the needed
photo variants and bookmark artwork. Immediate later visits reused them, and
all ten nav images stayed complete. Browser reuse and server HITs establish
resource availability. Decoding, painting and compositing are separate costs.

## Production comparison

Both builds ran via `pnpm build` and `pnpm start` on the same macOS 26.5.2
host with Node 24.3.0, pnpm 11.20.0, Next 16.5.0 and the tracked lockfile.
The table uses the median of three Chromium 159 runs per page with the
Playwright Pixel 7 profile, 4× CPU slowdown, 150 ms latency, and
1,600/750 Kibit/s down/up. Each cold sample starts a new context. The warm
sample repeats the same document navigation in that context with ordinary
caching. The server image cache can be warm. Resource Timing transfer sizes
include browser-accounted HTTP overhead. Totals include the navigation
response and background requests observed by 1.3 s after load.

| Page | Cold font bytes before → after | Cold photo bytes both | Cold SVG bytes both | Total cold bytes before → after | Total warm bytes before → after |
| --- | ---: | ---: | ---: | ---: | ---: |
| EN Home | 286,971 → 103,188 | 0 | 12,434 | 523,646 → 339,277 | 21,528 → 21,083 |
| RU Home | 286,971 → 103,188 | 0 | 12,434 | 524,304 → 339,938 | 22,560 → 21,493 |
| EN Places | 286,971 → 154,280 | 635,940 | 10,886 | 1,173,826 → 1,040,510 | 24,814 → 24,385 |
| RU Places | 286,971 → 154,280 | 635,940 | 10,886 | 1,175,117 → 1,041,791 | 25,531 → 25,101 |

| Page | Cold LCP median before → after | Warm LCP median before → after | Cold CLS before and after |
| --- | ---: | ---: | ---: |
| EN Home | 1,124 → 676 ms | 196 → 208 ms | 0 |
| RU Home | 1,124 → 676 ms | 216 → 188 ms | 0 |
| EN Places | 3,980 → 3,428 ms | 216 → 220 ms | 0.000066 |
| RU Places | 3,980 → 3,412 ms | 216 → 224 ms | 0.000257 |

Warm CLS was zero across these Chromium runs. Cold Places still spent more
than three seconds at this lab network rate and photos made up most of the
transfer. These are loopback lab measurements with three repetitions.

The original TTF responses delivered 285,771 encoded body bytes across all
four faces in Chromium. With `preload: false`, Home requests 400 and 700
(102,588 body bytes), Places adds 500 (153,380 total), and route detail can
request all four (204,880 total). The first Home → Places client navigation
therefore loads Medium on demand (51,092 transfer bytes). The immediate repeat
uses the cache. The existing `font-display: swap` declarations still apply.
No TTF requests appeared in the candidate data and the obsolete public TTF
URL returned 404.

Unthrottled WebKit 27.2 with the iPhone 13 profile confirmed the byte reduction.
Cold Home font transfer fell from 287,243 to 103,188 bytes and Places fell to
154,280 bytes. The EN Home and Places cold LCP medians were 116 → 56 ms and
84 → 56 ms on loopback. WebKit and Chromium both matched the settled pixels
across Home and Places in EN/RU, Routes, carousel, grid, place detail, Saved
and Quiz. The seeded Chromium Saved thumbnail view also matched pixel for
pixel. Chromium's platform font records matched for the sampled nodes,
including Poppins in English headings and Arial for Cyrillic, with Poppins
retained for covered characters in mixed Russian copy.

Raw browser measurements are in the local ignored
`performance-results/resource-optimization/` directory. Performance and
paint observations cover emulated mobile profiles on a Mac. Physical browser
behavior and the deployed Vercel edge cache remain unverified.

### Loading and test verification

A throttled Places filmstrip shows fallback text swapping to Poppins in both
builds, with the same image placeholders and final crops. The sampled sequence
showed no blank frame after content first appeared. In the three Chromium
network runs, the Bold response finished about 0.2 s earlier on Home and 0.1 s
earlier on Places. Response completion and sampled frames measure different
stages of rendering, and the existing cold fallback swap remains visible under
throttling.

Initial candidate runs exposed strict-mode locator failures when streamed
placeholders and rendered content coexisted in the DOM. The original tests
passed on a separate build of the baseline commit. The affected assertions
now scope the route summary and tags to the main that contains the actual view
switch or schedule trigger, and scope the flower and sheet to the place
detail with the Visit control. The assertions and snapshot files are the same.

Final checks passed: `pnpm build`, `pnpm check` (lint, formatting and type
checking), `pnpm test:unit` (11 tests), `pnpm check:design-tokens
scripts/design/figma-tokens.json` (187 variables and 17 roles),
`pnpm test:visual --repeat-each=3` (12 runs), `pnpm test:e2e` (26 tests),
and `git diff --check`. A separate Chrome DevTools run confirmed that the
Russian Places page requests only WOFF2 fonts. Chrome also made a default
`/favicon.ico` request that returned 404. The baseline tree has no favicon.
