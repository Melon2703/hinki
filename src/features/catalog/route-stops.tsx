"use client";

import { usePathname } from "next/navigation";
import { Bookmark } from "@/features/library/bookmarks";
import type { Locale, Place } from "./mock-catalog";
import { PlaceStops } from "./place-stops";
import { RouteSchedule, type ScheduleItem } from "./route-schedule";

export function RouteStops({
  locale,
  slug,
  stops,
  grid,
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
  const root = `/${locale}${quizQuery === undefined ? "" : "/quiz"}`;
  const context = quizQuery ? `&${quizQuery}` : "";
  const placeContext = fromSaved ? "&from=saved-route" : context;
  const routeContext = fromSaved ? "&from=saved" : context;
  const quizResult = pathname === `/${locale}/quiz` ? "&step=result" : "";
  return (
    <PlaceStops
      locale={locale}
      stops={stops}
      grid={grid}
      selected={selected}
      summary={summary}
      scheduled={Boolean(schedule)}
      viewHref={(grid, index) =>
        `${pathname}?view=${grid ? "grid" : "carousel"}&stop=${index}${routeContext}${quizResult}`
      }
      placeHref={(place, grid, index) =>
        `${root}/places/${place.id}?route=${slug}&view=${grid ? "grid" : "carousel"}&stop=${index}${placeContext}`
      }
      actions={
        <>
          {schedule && <RouteSchedule locale={locale} items={schedule} />}
          <Bookmark
            id={slug}
            kind="route"
            locale={locale}
            detailCompact={Boolean(schedule)}
          />
        </>
      }
    />
  );
}
