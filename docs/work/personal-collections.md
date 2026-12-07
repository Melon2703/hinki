# Personal Collections

Implementation scope: guest creation and management, based on [the approved Figma page](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=121-1489). The entry point is `/[locale]/saved?view=collections` for EN and RU. Sign-in and guest library import are planned for the final pre-release slice. Collection cards open the shared carousel/grid viewer, while the settings action opens the editor.

- New collections require a saved place and are written only when the first selection of places is saved. Leaving the creation flow discards the draft. Multiple collections can reference the same place, with one membership per place within each collection
- Collections use the versioned `hinki.library.v1` browser record and read existing bookmarks through the Browse & Save store. Reordering writes on a completed drop after a revision check. Title edits write on confirmation or blur. The editor retains the corresponding draft after a failed write. A failed rename preserves both the draft and its error when the guest leaves and reopens Settings within Saved. Browser storage remains subject to the same durability and cross-tab limitations as guest bookmarks
- Drag the 44 px handle with a touch or mouse. The rest of the row scrolls natively and its link opens the place. The focused handle supports Space to pick up and drop, arrow keys to move, and Escape to cancel. The editor loads @hello-pangea/dnd for touch, mouse, and keyboard reordering.
- A place opened in the viewer returns to the collection with its layout and position. A non-empty collection is complete when every member is marked visited in the existing guest library. The shared Remove action removes a bookmark, a collection membership or a collection according to its list. Saved actions use the shared press feedback.

## Verification

- `pnpm check`, `pnpm build`, and all three collection browser scenarios passed. Desktop mouse, keyboard, and emulated touch reordering were verified in Chromium.
- Figma design context and Chrome DevTools at 390 × 844 were used to compare the Saved, creation, selection and collection layouts against the approved frames
- [Browser scenarios](../../tests/e2e/personal-collections.spec.ts) cover the saved-place prerequisite, adding in batches, pointer reorder, reload, bookmark independence and retry after write failures
