# Personal Collections

Implementation scope: guest creation, adding saved places and drag reorder in [the approved Figma page](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=121-1489). The entry point is `/[locale]/saved?view=collections` for EN and RU. Sign-in and guest library import are planned for the final pre-release slice. Quiz Matching is the next planned slice

- New collections require a saved place and are written only when the first selection of places is saved. Leaving the creation flow discards the draft. Multiple collections can reference the same place, with one membership per place within each collection
- Collections use the versioned `hinki.library.v1` browser record and read existing bookmarks through the Browse & Save store. Reordering writes on drop. The current view retains the draft on a failed write and offers retry. Browser storage remains subject to the same durability and cross-tab limitations as guest bookmarks
- Touch reorder uses a short hold before dragging. Keyboard reorder uses Space, arrow keys and Space to drop, with Escape to cancel. Reduced motion suppresses row transitions
- A place in a collection opens its catalog detail with a link back to that collection. The shared Remove action removes a bookmark, a collection membership or a collection according to its list. Landing animations start from the actual on-screen release coordinates. A displaced row that has reached its slot stays in place. Saved buttons compress while pressed and rebound on release

## Verification

- `pnpm check`, `pnpm build`, and all 11 tests in `pnpm test:e2e` passed in local Chromium
- Figma design context and Chrome DevTools at 390 × 844 were used to compare the Saved, creation, selection and collection layouts against the approved frames
- [Browser scenarios](../../tests/e2e/personal-collections.spec.ts) cover the saved-place prerequisite, adding in batches, pointer reorder, reload, bookmark independence and retry after write failures
