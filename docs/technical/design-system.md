# Hinki design system

The [reconciled Figma design system](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=104-969) defines shared UI. The [versioned export](../../scripts/design/figma-tokens.json) contains 161 Foundations variables, 26 Semantic aliases and the Poppins text styles read on 2026-12-07. [Design tokens](../../src/app/design-tokens.css) is the CSS source for those variables and the text roles used by the frontend. The locale layout loads the four static Poppins WOFF2 faces (400, 500, 600 and 700). CSS roles and inputs share that font family.

Figma numeric values for CSS `rem` tokens are the pixel equivalents at a 16 px root size. The browser retains relative units and responsive formulas. Figma text styles define typography roles. Motion durations are in milliseconds. Runtime feedback uses the shared CSS duration and easing tokens. SVG artwork and individual screen positioning are maintained as part of their respective assets and layouts.

## Figma canvas organization

The Design System canvas groups existing assets under **Foundations & assets**, **Shared components**, **Product components**, and **Usage guidelines**. Keep related variants together and place usage guidance next to the variants when the guidance applies to a single component. Preserve existing master IDs and component keys when moving assets.

Organize mobile screens by flow in native Figma sections, with consistent frame alignment and enough space for Figma's frame names. Use the screen's frame name for its canvas label. The Browse & Save page has a dedicated [Olya’s route schedule](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=215-1156) section for its closed and open states.

## Figma–frontend synchronization

Apply this workflow whenever a change touches UI design, implementation, or verification.

1. Start with the Hinki Figma design system and the approved frames for the affected screens. Use library components, variants, variables, and styles as the baseline. Use Code Connect to locate and reuse the corresponding frontend implementation.
2. Match approved Figma specifications exactly for the affected components and states, including typography, colors, layout, spacing, dimensions, and icons. Verify interaction and motion against the approved design wherever they are specified.
3. Check other screens and states that reuse the affected pattern in Figma and the frontend. Keep equivalent uses aligned through shared components, variants, and tokens. When a new reusable pattern is needed, add it to the Figma design system before using it across screens. Verify the affected instances after changing a shared pattern.
4. Notify the project owner as soon as you find a discrepancy. Include the affected Figma nodes, the frontend location where applicable, and the expected and observed behavior or values. Bring the frontend into line with the approved design within the task scope. If an approved frame conflicts with the design system, or a technical constraint prevents an exact match, raise it with the owner before choosing a deviation.
5. Before completing the change, compare the rendered frontend with the affected Figma frames and states. Run the token check with a fresh Figma export when shared tokens change, and run the relevant visual and interaction checks. Verify Code Connect paths or templates when the corresponding code changes. Report any unresolved differences or verification limits in the handoff.

## Code Connect

The route card master and its catalog and Quiz instances now use stop count, departure, and total duration. The Browse & Save canvas includes [Olya’s route card](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=209-3421) and linked [closed](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=208-1169) and [open](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=208-1226) schedule states. The [schedule components](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=208-1121) use editable vectors and text. Their library publication and Code Connect mappings are pending.

[Action / Google Maps link](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=204-1124) uses the existing primary action tokens and a localized label. Its code counterpart is [`GoogleMapsLink`](../../src/features/catalog/google-maps-link.tsx), used in the Location section of place details when a verified map target is available. Library publication and Code Connect mapping for this new master are pending.

The table gives the current React counterparts. The 2026-12-07 live lookup confirmed all six Bookmark templates and the file-level mappings for Place Card, Route Card, both Visit controls, Quiz Answer Control, Quiz State Message, Saved Remove and Language Switch. It returned no mapping for Schedule or Google Maps.

| Figma component | Code counterpart |
| --- | --- |
| [Navigation capsule](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=56-1086) | [`TabBar`](../../src/features/catalog/tab-bar.tsx), mounted in the locale layout. |
| [Place catalog card](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=101-1614) | [`PlaceCard`](../../src/features/catalog/presentation.tsx). File-level mapping verified. |
| [Route catalog card](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=81-1205) | [`RouteCard`](../../src/features/catalog/presentation.tsx). File-level mapping verified. |
| [Bookmark action](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=56-1098) | [`Bookmark`](../../src/features/library/bookmarks.tsx) |
| [Route view switch](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=56-1109) | View switch in [`PlaceStops`](../../src/features/catalog/place-stops.tsx), shared by authored routes and personal collections |
| [Saved visit](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=173-1094) and [detail visit](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=173-1103) | [`VisitButton`](../../src/features/library/visit-button.tsx) |
| [Saved route complete](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=178-2318) | [`VisitCompletion`](../../src/features/library/visit-completion.tsx), used by Saved routes and collections |
| [Quiz answer control](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=153-1566) | Option rendering in [`QuizOptions`](../../src/features/quiz/quiz-options.tsx) |
| [Quiz state message](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=178-2319) | Message in [`QuizState`](../../src/features/quiz/quiz-state.tsx). File-level mapping verified. |
| [Saved remove](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=173-1090) | [`RemoveAction`](../../src/features/library/remove-action.tsx) |
| [Saved tabs](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=173-1068) | [`LibraryTabs`](../../src/features/library/library-tabs.tsx), also used in loading |
| [Wordmark](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=78-1114) | [`WordmarkArtwork`](../../src/components/brand-artwork.tsx), mounted in the locale layout. [`Wordmark`](../../src/features/catalog/presentation.tsx) reserves its slot in the screen header. |
| [Language switch](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=106-892) | Switch in the [locale home page](../../src/app/%5Blocale%5D/page.tsx) |

The live lookup returned previous source files for all five Navigation Capsule variants (`presentation.tsx`), both Route View Switch variants (`route-stops.tsx`), Saved Tabs (`collections.tsx`), completion (`saved-routes.tsx`) and wordmark (`presentation.tsx`). The repository counterparts are listed above. The 03.2b write attempt for the four previously identified mappings was rejected because writing connections requires an Organization or Enterprise library. The main header resolves to [`Heading`](../../src/features/catalog/presentation.tsx), which owns the section, detail, editorial and result roles.

## Stylesheet entry point

[`globals.css`](../../src/app/globals.css) loads Tailwind, design tokens, [shell and navigation](../../src/app/shell.css), [catalog and detail components](../../src/app/catalog.css), [personal library](../../src/app/library.css), and [product states](../../src/app/product-states.css) in that order. Screen headers own their back actions. Catalog and stop cards select a visual variant directly. The Saved and loading rows share row dimensions and thumbnail slots.

## Verification

Run [the read-only export](../../scripts/design/export-figma-tokens.txt) in Hinki using Figma's `use_figma` tool. Save the returned variables and text styles, then run `pnpm check:design-tokens scripts/design/figma-tokens.json` against the refreshed file. The 2026-12-07 acceptance export matched all 187 stored variables and 24 Poppins text styles. The checker compares both variable collections, Web syntax, alias targets and the implemented CSS text roles. It also rejects references to undefined CSS text roles in the application stylesheets.
Run `pnpm build` followed by `pnpm test:visual` to compare the mobile Chromium snapshots for the place card, route card, closest route in Quiz, completed route in Saved, both route layouts, and the schedule. The initial baselines were captured on macOS. Playwright keeps baselines per platform. Use `pnpm test:visual --update-snapshots` when recording approved visual changes. [Mobile interaction and loading](../work/press-feedback.md) documents the active contract. [Mobile web acceptance](../work/mobile-web-acceptance.md) records the final checks.

### 03.2b Figma comparison

The production check used English fixture or editorial content at 390 × 844 and additional Russian layouts at widths down to 320 px and heights down to 550 px. Places and Routes both start the first card at x=29, y=167. The photo slots remain 106 and 154 px tall. Route and collection stops share the same card treatment. The English reference route starts its carousel and grid at y=243, with a 302 × 506 px cover and 160 × 218 px single-line grid tiles. The first Saved row starts at x=29, y=231 and measures 332 × 90 px. Quiz entry matches the 34/51 px heading, 37/41 px question and 48 px Continue control. The schedule occupies the bottom 422 px. These are measured layout checks with screenshot comparisons on selected states.

Known differences include the photos and saved marks in some fixture states and the solid navigation artwork documented below. The schedule uses static 50% shading in the browser to preserve the mobile performance treatment. Touch, Safari viewport behavior and safe-area behavior still require physical-device verification. Mobile layout can grow for localized text and uses natural document scrolling around fixed media and navigation.

## Bookmark template pilot

[Bookmark.figma.ts](../../figma/Bookmark.figma.ts) maps all three size variants to the `Bookmark` size prop. It explains both design states using the Saved library, which controls the rendered state at runtime. Published via the CLI under the React label, replacing the prior UI-created Bookmark mapping after a successful dry run. Figma MCP returned the rendered example with the expected size and state description for all six variants.

### Frontend surfaces

Use the solid color tokens and original vector artwork. The Figma capsule
master still shows the earlier textured treatment. The mobile simplification
brief supersedes that treatment in the frontend.
