# Mobile interaction and loading

## Press feedback

Ordinary controls animate their permanent visual child from scale 1 to 0.95 at
60 ms and back to 1 at 200 ms. The link, button or label keeps its size.
Same-tab navigation waits for the animation. Local mutations and native links
run during activation. Reduced motion skips the animation and its wait.

The locale layout owns the bottom capsule. Selecting a tab updates its icon
optimistically and starts App Router navigation in the same interaction. The
selected icon scales from the 24 px footprint to 48 px while the previous one
shrinks. Each link keeps a 48 px hitbox and both artwork variants are already
mounted. The router resolves the selected section, including Back, Forward and
detail-page context.

Grid and carousel switches update the URL and restore the selected stop
directly after press feedback. Place controls snap into their docked positions.
The schedule uses the native dialog. Collection reordering keeps live
pointer and keyboard feedback through a dedicated handle. Native Scroll Snap
keeps the current carousel card aligned, with spacing measured on resize. Each
carousel history entry remembers its stop without changing the shared URL. The
capsule uses the native bottom safe area, and the browser supplies system UI.

## Loading and reuse

Home, Places, Routes and Saved prerender by locale. Quiz entry and detail
screens support request-time deep links and use prefetched route skeletons.
Quiz steps and Saved views update native history within their segment. The
deterministic matching rules and direct-link validation are shared.

The five-minute Next.js browser cache reuses public page segments. The catalog
comes from the build, and public artwork can be reused for five minutes before
HTTP revalidation. Guest state is read directly from browser storage. Existing
same-tab notifications and cross-tab storage events refresh it after writes.
Storage-dependent lists show static placeholders on first load, and a failed
read exposes a local retry.

Use the production build for the [interaction checks](../../tests/performance/press-interactions.spec.ts). They cover the scale cycle, fixed hitboxes, same-document routing and reduced motion. See [mobile web acceptance](mobile-web-acceptance.md) for results and the [baseline](mobile-performance-baseline.md#physical-ios-safari-and-android-chrome-protocol) for the physical-device protocol.

## Visual consistency

The locale layout keeps the flower and wordmark inline and mounted during tab
navigation. Primary headings share the 34 px type and 51 px line box from the
Saved, Routes, and Places design frames. Detail and nested library headers keep
their own composition. Only the decorative flower wrapper clips at the top of
the place sheet. Catalog cards retain a permanent inset contour on the press
surface.

The bundled terrain sources use content-hashed WebP imports. Next Image picks
responsive variants for the actual slot. The first catalog card, the visible
carousel stop, and the place hero load eagerly. Off-screen photos remain lazy.
The local optimizer serves the hashed variants with immutable caching. The
five-minute App Router cache applies to page navigation separately.
