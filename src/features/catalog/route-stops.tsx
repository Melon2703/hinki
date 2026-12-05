"use client";

import Link from "next/link";
import { Bookmark } from "@/features/library/bookmarks";
import { useEffect, useRef, useState } from "react";
import { labels, type Locale, type Place } from "./mock-catalog";
import { Art, PlaceCard } from "./presentation";

export function RouteStops({
  locale,
  slug,
  stops,
  grid,
  selected,
  summary,
  quizQuery,
  fromSaved,
}: {
  locale: Locale;
  slug: string;
  stops: readonly Place[];
  grid: boolean;
  selected: number;
  summary: string;
  quizQuery?: string;
  fromSaved?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(selected);
  const t = labels[locale];
  const root = `/${locale}${quizQuery === undefined ? "" : "/quiz"}`;
  const context = quizQuery ? `&${quizQuery}` : "";
  const routeContext = fromSaved ? "&from=saved" : context;
  const placeContext = fromSaved ? "&from=saved-route" : context;
  function move(index: number) {
    const container = track.current;
    const child = container?.children[index];
    if (container && child && child instanceof HTMLElement)
      container.scrollLeft = child.offsetLeft;
  }
  useEffect(() => {
    if (!grid) move(selected);
  }, [selected, grid]);

  return (
    <>
      <div className="route-options">
        <p>{summary}</p>
        <div className="route-detail-actions">
          <Bookmark id={slug} kind="route" locale={locale} />
          <Link
            className="round-action route-switch"
            aria-label={grid ? t.carousel : t.grid}
            href={`${root}/routes/${slug}?view=${grid ? "carousel" : "grid"}&stop=${current}${routeContext}`}
          >
            <Art name={grid ? "carousel" : "grid"} width={20} height={20} />
          </Link>
        </div>
      </div>
      {!grid && (
        <div className="stop-controls">
          <button
            className="round-action"
            aria-label={t.prev}
            disabled={current === 0}
            onClick={() => move(current - 1)}
          >
            <Art name="back" width={24} height={24} />
          </button>
          <span aria-live="polite">
            {current + 1} / {stops.length}
          </span>
          <button
            className="round-action"
            aria-label={t.next}
            disabled={current === stops.length - 1}
            onClick={() => move(current + 1)}
          >
            <Art name="forward" width={24} height={24} />
          </button>
        </div>
      )}
      <div
        ref={track}
        className={grid ? "stop-grid" : "stop-track"}
        onScroll={() => {
          if (grid || !track.current) return;
          const container = track.current;
          const closest = [...container.children].reduce(
            (best, child, index) => {
              const distance = Math.abs(
                (child as HTMLElement).offsetLeft - container.scrollLeft,
              );
              return distance < best.distance ? { index, distance } : best;
            },
            { index: 0, distance: Infinity },
          );
          setCurrent(closest.index);
        }}
      >
        {stops.map((place, index) => (
          <PlaceCard
            key={place.id}
            place={place}
            locale={locale}
            index={index}
            carousel={!grid}
            href={`${root}/places/${place.id}?route=${slug}&view=${grid ? "grid" : "carousel"}&stop=${index}${placeContext}`}
          />
        ))}
      </div>
    </>
  );
}
