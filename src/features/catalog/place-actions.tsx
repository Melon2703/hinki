"use client";

import { useEffect, useRef } from "react";
import { PressLink } from "@/components/press-feedback";

import { VisitButton } from "@/features/library/visit-button";
import { Bookmark } from "@/features/library/bookmarks";
import { labels, type Locale } from "./mock-catalog";
import { Art } from "./presentation";

export function PlaceActions({
  back,
  id,
  locale,
  canMarkVisited,
}: {
  back: string;
  id: string;
  locale: Locale;
  canMarkVisited: boolean;
}) {
  const actions = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = actions.current;
    const sheet = layer?.closest(".place-sheet");
    if (!layer || !sheet) return;

    function dock() {
      if (layer && sheet)
        layer.toggleAttribute(
          "data-docked",
          sheet.getBoundingClientRect().top <= 84,
        );
    }

    dock();
    window.addEventListener("scroll", dock, { passive: true });
    return () => window.removeEventListener("scroll", dock);
  }, []);

  return (
    <div
      className="place-actions"
      ref={actions}
      data-visit-enabled={canMarkVisited || undefined}
    >
      <PressLink
        className="round-action place-back"
        href={back}
        aria-label={labels[locale].back}
      >
        <Art name="back" width={24} height={24} />
      </PressLink>
      {canMarkVisited && (
        <div className="place-visit">
          <VisitButton id={id} locale={locale} />
        </div>
      )}
      <div className="place-bookmark">
        <Bookmark id={id} locale={locale} size="hero" />
      </div>
    </div>
  );
}
