"use client";

import { PressLink, PressButton } from "@/components/press-feedback";

import { Bookmark } from "@/features/library/bookmarks";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { labels, type Locale, type Place } from "./mock-catalog";
import { RouteSchedule, type ScheduleItem } from "./route-schedule";
import { Art, PlaceCard } from "./presentation";

function savedStop(pathname: string, count: number, fallback: number) {
  const saved = window.history.state?.hinkiRouteStop;
  return window.location.pathname === pathname &&
    saved?.url === window.location.href &&
    Number.isInteger(saved.index) &&
    saved.index >= 0 &&
    saved.index < count
    ? Number(saved.index)
    : fallback;
}

export function RouteStops({
  locale,
  slug,
  stops,
  grid: initialGrid,
  selected,
  summary,
  quizQuery,
  fromSaved,
  schedule,
}: {
  locale: Locale;
  slug: string;
  stops: readonly Place[];
  grid: boolean;
  selected: number;
  summary: string;
  quizQuery?: string;
  fromSaved?: boolean;
  schedule?: readonly ScheduleItem[];
}) {
  const pathname = usePathname();
  const track = useRef<HTMLDivElement>(null);
  const snapSpacing = useRef(0);
  const [{ grid, restoreStop }, setView] = useState({
    grid: initialGrid,
    restoreStop: selected,
  });
  const [current, setCurrent] = useState(selected);
  const t = labels[locale];
  const root = `/${locale}${quizQuery === undefined ? "" : "/quiz"}`;
  const context = quizQuery ? `&${quizQuery}` : "";
  const placeContext = fromSaved ? "&from=saved-route" : context;
  const view = grid ? "carousel" : "grid";
  const routeContext = fromSaved ? "&from=saved" : context;
  const quizResult = pathname === `/${locale}/quiz` ? "&step=result" : "";
  const switchHref = `${pathname}?view=${view}&stop=${current}${routeContext}${quizResult}`;
  function move(index: number) {
    const container = track.current;
    const child = container?.children[index];
    if (container && child && child instanceof HTMLElement)
      container.scrollLeft = child.offsetLeft;
  }
  useLayoutEffect(() => {
    const container = track.current;
    if (grid || !container) return;

    function measure() {
      const first = container?.firstElementChild;
      const second = first?.nextElementSibling;
      snapSpacing.current =
        first instanceof HTMLElement && second instanceof HTMLElement
          ? second.offsetLeft - first.offsetLeft
          : 0;
    }

    measure();
    move(savedStop(pathname, stops.length, restoreStop));
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [restoreStop, grid, pathname, stops.length]);

  useEffect(() => {
    function restoreView() {
      if (window.location.pathname !== pathname) return;
      const query = new URLSearchParams(window.location.search);
      const index = Number(query.get("stop"));
      const fallback =
        Number.isInteger(index) && index >= 0 && index < stops.length
          ? index
          : 0;
      const stop = savedStop(pathname, stops.length, fallback);
      setView({ grid: query.get("view") === "grid", restoreStop: stop });
      setCurrent(stop);
    }

    window.addEventListener("popstate", restoreView);
    return () => window.removeEventListener("popstate", restoreView);
  }, [pathname, stops.length]);

  function switchView() {
    window.history.pushState(null, "", switchHref);
    setView({ grid: !grid, restoreStop: current });
  }

  return (
    <>
      <div className="route-options">
        <p>{summary}</p>
        <div className="route-detail-actions">
          {schedule && <RouteSchedule locale={locale} items={schedule} />}
          <Bookmark id={slug} kind="route" locale={locale} />
          <PressLink
            className="round-action route-switch"
            aria-label={grid ? t.carousel : t.grid}
            href={switchHref}
            onAction={switchView}
          >
            <Art name={grid ? "carousel" : "grid"} width={20} height={20} />
          </PressLink>
        </div>
      </div>
      {!grid && (
        <div className="stop-controls">
          <PressButton
            className="round-action"
            aria-label={t.prev}
            disabled={current === 0}
            onAction={() => move(current - 1)}
          >
            <Art name="back" width={24} height={24} />
          </PressButton>
          <span aria-live="polite">
            {current + 1} / {stops.length}
          </span>
          <PressButton
            className="round-action"
            aria-label={t.next}
            disabled={current === stops.length - 1}
            onAction={() => move(current + 1)}
          >
            <Art name="forward" width={24} height={24} />
          </PressButton>
        </div>
      )}
      <div
        ref={track}
        className={grid ? "stop-grid" : "stop-track"}
        onScroll={(event) => {
          const spacing = snapSpacing.current;
          if (grid || spacing <= 0) return;
          // Cards share one width and gap. Scroll Snap handles resize and alignment.
          const closest = Math.round(event.currentTarget.scrollLeft / spacing);
          const index = Math.max(0, Math.min(stops.length - 1, closest));
          if (index === current || window.location.pathname !== pathname)
            return;
          setCurrent(index);
          // Keep the entry's scroll position without changing the shareable URL.
          if (savedStop(pathname, stops.length, -1) !== index)
            window.history.replaceState(
              {
                ...window.history.state,
                hinkiRouteStop: { url: window.location.href, index },
              },
              "",
            );
        }}
      >
        {stops.map((place, index) => (
          <PlaceCard
            key={place.id}
            place={place}
            locale={locale}
            index={index}
            carousel={!grid}
            eager={grid ? index < 2 : index === restoreStop}
            href={`${root}/places/${place.id}?route=${slug}&view=${grid ? "grid" : "carousel"}&stop=${index}${placeContext}`}
          />
        ))}
      </div>
    </>
  );
}
