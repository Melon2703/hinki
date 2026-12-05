# Hinki design system

[Figma design system](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=38-49) is the reference for shared UI. The [web token file](../../src/app/design-tokens.css) mirrors the active `Hinki — Foundations` collection. Each variable's Web code syntax points to the matching CSS custom property. The collection and CSS were checked against each other for variable names, types, values and Web code syntax on 2026-12-05.

Figma numeric values for CSS `rem` tokens are the pixel equivalents at a 16 px root size. The browser retains relative units and responsive formulas. Figma text styles define typography roles. Motion durations are in milliseconds, and easing strings are shared by the stylesheet and Web Animations API callers. SVG artwork and individual screen positioning are maintained as part of their respective assets and layouts.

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

Figma MCP verified the file-level paths for all 14 components or component sets below. Bookmark returns the explicit component name and a rendered CLI template. The other checked mappings are file-level. All six Bookmark variants, both Route View Switch variants, and all five Navigation Capsule variants have verified paths. The Quiz State Message mapping was verified on its master and both screen instances.

| Figma component | Code counterpart |
| --- | --- |
| [Navigation capsule](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=56-1086) | Navigation in [`Shell`](../../src/features/catalog/presentation.tsx). File-level mapping verified for all five variants. |
| [Place catalog card](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=101-1614) | [`PlaceCard`](../../src/features/catalog/presentation.tsx). File-level mapping verified. |
| [Route catalog card](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=81-1205) | [`RouteCard`](../../src/features/catalog/presentation.tsx). File-level mapping verified. |
| [Bookmark action](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=56-1098) | [`Bookmark`](../../src/features/library/bookmarks.tsx) |
| [Route view switch](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=56-1109) | View switch in [`RouteStops`](../../src/features/catalog/route-stops.tsx) |
| [Saved visit](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=173-1094) and [detail visit](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=173-1103) | [`VisitButton`](../../src/features/library/visit-button.tsx) |
| [Saved route complete](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=178-2318) | Passive status in [`SavedRoutes`](../../src/features/library/saved-routes.tsx) |
| [Quiz answer control](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=153-1566) | Option rendering in [`QuizOptions`](../../src/features/quiz/quiz-options.tsx) |
| [Quiz state message](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=178-2319) | Message in [`QuizState`](../../src/features/quiz/quiz-state.tsx). File-level mapping verified. |
| [Saved remove](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=173-1090) | [`RemoveAction`](../../src/features/library/remove-action.tsx) |
| [Saved tabs](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=173-1068) | Tabs in [`PersonalLibrary`](../../src/features/library/collections.tsx) |
| [Wordmark](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=78-1114) | [`Wordmark`](../../src/features/catalog/presentation.tsx) |
| [Language switch](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=106-892) | Switch in the [locale home page](../../src/app/%5Blocale%5D/page.tsx) |

## Verification

Run [the read-only export](../../scripts/design/export-figma-tokens.txt) in the Hinki file using Figma's `use_figma` tool, save its returned JSON array, and run `pnpm check:design-tokens <export.json>` (or pass the JSON on stdin with `-`). Use a fresh export when checking the live library. The command reports missing, duplicate, or differing values and Figma Web code syntax, with a failing exit status on drift.

Run `pnpm build` followed by `pnpm test:visual` to compare the mobile Chromium snapshots for the place card, route card, closest route in Quiz, completed route in Saved, and both route layouts. The initial baselines were captured on macOS. Playwright keeps baselines per platform. Use `pnpm test:visual --update-snapshots` when recording approved visual changes. The existing browse and save end-to-end test checks transition duration and navigation stacking in both directions.

### Figma comparison

The 2026-12-05 audit compared English mobile renders at 390 × 844 with the current Figma screen exports. All 161 tokens matched the live collection. Playwright snapshots compare browser output with browser baselines. The direct Figma review identified these open differences:

| Screen | Difference |
| --- | --- |
| [Places](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=87-1607) | Card bounds and image height match. The frontend card copy sits slightly higher and its bookmark sits lower than in Figma. |
| [Routes](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=82-1253) | The first browser card starts at approximately 149 px, compared with 167 px in Figma. The second route title has tighter line spacing in the browser. |
| [Quiz closest route](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=146-1163) | Main layout aligns. The route thumbnail crop and the alignment of the card metadata and bookmark differ slightly. |
| [Saved route complete](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=173-2871) | Completion and remove controls align. The browser shows the first stop photo, while Figma shows the route cover. |
| [Route grid](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=53-1058) | Card boundaries align. Card text alignment, typography, and some photo crops differ. The recorded bookmark states also differ between the fixture and the design. |

## Bookmark template pilot

[Bookmark.figma.ts](../../figma/Bookmark.figma.ts) maps all three size variants to the `Bookmark` size prop. It explains both design states using the Saved library, which controls the rendered state at runtime. Published via the CLI under the React label, replacing the prior UI-created Bookmark mapping after a successful dry run. Figma MCP returned the rendered example with the expected size and state description for all six variants.

### Frontend grain

`scripts/design/generate-film-grain.mjs` generates 2× PNG tiles from the opaque UI color tokens and embeds the relevant tiles as SVG patterns in the color artwork. The original SVG paths remain vector, including at zoom. The tiles use the approved 100% monochrome grain. Regenerate the assets when changing those tokens or source illustrations. White and black surfaces, text, border strokes, and photographs use their original rendering. The grain is currently a frontend treatment.
