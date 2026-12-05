"use client";

import { motionTiming } from "@/components/motion-timing";

import Link from "next/link";
import { Bookmark } from "@/features/library/bookmarks";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { labels, type Locale, type Place } from "./mock-catalog";
import { RouteSchedule, type ScheduleItem } from "./route-schedule";
import { Art, PlaceCard } from "./presentation";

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
  const transition = useRef<ViewTransition | null>(null);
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
    if (!grid) move(restoreStop);
  }, [restoreStop, grid]);

  useEffect(() => {
    function restoreView() {
      if (window.location.pathname !== pathname) return;
      const query = new URLSearchParams(window.location.search);
      const index = Number(query.get("stop"));
      const stop =
        Number.isInteger(index) && index >= 0 && index < stops.length
          ? index
          : 0;
      setView({ grid: query.get("view") === "grid", restoreStop: stop });
      setCurrent(stop);
    }

    window.addEventListener("popstate", restoreView);
    return () => {
      window.removeEventListener("popstate", restoreView);
      transition.current?.skipTransition();
    };
  }, [pathname, stops.length]);

  function switchView() {
    if (transition.current) return;

    const update = () => {
      window.history.pushState(null, "", switchHref);
      flushSync(() => setView({ grid: !grid, restoreStop: current }));
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update();
      return;
    }

    if (!document.startViewTransition) {
      update();
      track.current?.animate(
        [
          { opacity: 0.45, transform: "scale(.97)" },
          { opacity: 1, transform: "none" },
        ],
        motionTiming("--motion-duration-440", "--motion-easing-ease-in-out"),
      );
      return;
    }

    const html = document.documentElement;
    html.dataset.routeTransition = view;
    const activeTransition = document.startViewTransition(update);
    transition.current = activeTransition;
    void activeTransition.finished
      .catch(() => {})
      .finally(() => {
        if (transition.current === activeTransition) {
          transition.current = null;
          delete html.dataset.routeTransition;
        }
      });
  }

  return (
    <>
      <div className="route-options">
        <p>{summary}</p>
        <div className="route-detail-actions">
          {schedule && <RouteSchedule locale={locale} items={schedule} />}
          <Bookmark id={slug} kind="route" locale={locale} />
          <Link
            className="round-action route-switch"
            aria-label={grid ? t.carousel : t.grid}
            href={switchHref}
            onNavigate={(event) => {
              event.preventDefault();
              switchView();
            }}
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
            transitionName={`route-stop-${index}`}
            carousel={!grid}
            href={`${root}/places/${place.id}?route=${slug}&view=${grid ? "grid" : "carousel"}&stop=${index}${placeContext}`}
          />
        ))}
      </div>
    </>
  );
}
