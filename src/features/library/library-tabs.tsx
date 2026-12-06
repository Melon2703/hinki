import { PressLink } from "@/components/press-feedback";
import { labels, type Locale } from "@/features/catalog/mock-catalog";
import { collectionCopy } from "./collection-copy";

export function LibraryTabs({
  locale,
  show,
}: {
  locale: Locale;
  show: "places" | "collections" | "routes";
}) {
  const t = collectionCopy[locale];
  const base = `/${locale}/saved`;
  const index = `${base}?view=collections`;
  return (
    <nav className="library-tabs" aria-label={labels[locale].saved}>
      <PressLink
        local
        className="library-pill"
        href={base}
        aria-current={show === "places" ? "page" : undefined}
      >
        {labels[locale].places}
      </PressLink>
      <PressLink
        local
        className="library-pill"
        href={index}
        aria-current={show === "collections" ? "page" : undefined}
      >
        {t.collections}
      </PressLink>
      <PressLink
        local
        className="library-pill"
        href={`${base}?view=routes`}
        aria-current={show === "routes" ? "page" : undefined}
      >
        {labels[locale].routes}
      </PressLink>
    </nav>
  );
}
