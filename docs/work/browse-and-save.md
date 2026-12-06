# Browse & Save

- **Status** · Implemented and verified locally with fixtures
- **Reporting cutoff** · 2026-12-04
- **Next planned slice** · Personal Collections

## Delivered

- RU and EN Home, Routes, Places, and Saved screens with 10 local fixture places and two routes. Unknown routes and places return 404
- Routes open in the carousel. Carousel and Grid keep the current stop when switching, and place details link back to the originating view and stop
- Guest bookmarks can be added and removed and persist after reload in the same browser. Storage errors report the failed operation
- Place Detail uses a viewport-fixed photograph behind the scrolling sheet, with clipping local to the photograph and flower. Back, Visit when available, and Bookmark overlap the sheet edge. An intersection observer docks them beside the title in space reserved before scrolling. The navigation cover starts at the capsule midpoint
- The local Postgres schema covers places, routes, localized text, ordered place and auxiliary stops, and read-only public policies. The app currently reads the TypeScript fixture catalog independently of Postgres

## Evidence

| Artifact or check | Result |
| --- | --- |
| [Browse & Save screens](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=96-2280) | Active designs are organized into catalog and saved, route and place views, and empty and recovery states |
| [Design system](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=38-49) | Figma readback across 16 screens found 321 instances linked to 44 masters on the design-system page, with zero unresolved links. The two positions of the detail actions are shown in Figma, and their animation runs in the app |
| `pnpm check` and `pnpm build` | Passed on the local application candidate |
| [Playwright checks](../../tests/e2e/browse-save.spec.ts) | Seven tests passed in local Chromium, covering locale routing, catalog counts, missing URLs, saving and reloading, restoring a stop across view changes, failed storage writes, and the place actions |
| [SQL checks](../../supabase/tests/setup.test.sql) | Ten checks passed in an isolated local Postgres database, covering anonymous visibility, read-only access, fixture counts, stop order, and hiding a route after a referenced place is withdrawn |

Initial visual-direction work and the owner handoff are recorded in commit `86631a1`. This record supersedes that draft status. The [product specification](../product/specification.md), [UX](../product/ux.md), and [delivery plan](../technical/quality-delivery.md) remain the sources for scope and acceptance criteria.

## Remaining before public release

- Connect the interface to the approved, published catalog through typed read queries. Verify publication boundaries, local fixture isolation, attribution, reviewed translations and media rights against the production data path
- Render auxiliary stops, such as transfers, in their authored sequence. The SQL fixture tests a transfer, while the current interface renders place stops
- Repeat the release verification on the connected catalog. Evidence in this record covers the local candidate and Figma, with no public deployment or real-content pilot

## Handoff

[Personal Collections](personal-collections.md) follows Browse & Save. Quiz Matching is the next planned slice, with optional sign-in and guest library import in the final pre-release slice of the [delivery plan](../technical/quality-delivery.md).
