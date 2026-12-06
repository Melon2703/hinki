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
  const dockSentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = actions.current;
    const sentinel = dockSentinel.current;
    if (!layer || !sentinel) return;

    // The sentinel ends at the sheet's top and moves with the sheet.
    const observer = new IntersectionObserver(
      (entries) => {
        const last = entries.at(-1);
        if (last) layer.toggleAttribute("data-docked", !last.isIntersecting);
      },
      { rootMargin: "-84px 0px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        ref={dockSentinel}
        className="place-dock-sentinel"
        aria-hidden="true"
      />
      <div
        className="place-actions"
        ref={actions}
        data-visit-enabled={canMarkVisited || undefined}
      >
        <PressLink
          className="round-action"
          href={back}
          aria-label={labels[locale].back}
        >
          <Art name="back" width={24} height={24} />
        </PressLink>
        {canMarkVisited && <VisitButton id={id} locale={locale} />}
        <Bookmark id={id} locale={locale} size="hero" />
      </div>
    </>
  );
}
