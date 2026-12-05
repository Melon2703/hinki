// url=https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=56-1098
// source=src/features/library/bookmarks.tsx
// component=Bookmark
import figma from "figma";

const instance = figma.selectedInstance;
const size = instance.getEnum("Size", {
  Compact: "compact",
  Standard: "standard",
  Hero: "hero",
});
const state = instance.getEnum("State", {
  Unsaved: "This place is absent from the Saved library.",
  Saved: "This place is present in the Saved library.",
});

const bookmark = {
  id: "hinki-bookmark",
  imports: ['import { Bookmark } from "@/features/library/bookmarks";'],
  example: figma.code`// ${state}
<Bookmark id="stone-arch" locale="en" size="${size}" />`,
};

export default bookmark;
