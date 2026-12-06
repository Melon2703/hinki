import { PressLink } from "@/components/press-feedback";
import { labels, routePlaces, type Locale, type Route } from "./mock-catalog";
import { Art, Heading, Shell } from "./presentation";
import { RouteStops } from "./route-stops";

export function routeSummary(
  route: Route,
  locale: Locale,
  stops = routePlaces(route),
) {
  const minutes = stops.reduce((total, stop) => total + stop.minutes, 0);
  const count =
    locale === "en" ? `${stops.length} stops` : `Остановок: ${stops.length}`;
  const routeInfo = route.editorial
    ? locale === "en"
      ? "From Tbilisi · 15 hr 30 min"
      : "Из Тбилиси · 15 ч 30 мин"
    : locale === "en"
      ? `On foot · ${minutes} min at the stops`
      : `Пешком · ${minutes} мин на остановках`;
  return `${count} · ${routeInfo}`;
}

export function RouteDetail({
  locale,
  route,
  query,
  quiz,
  localBack,
}: {
  locale: Locale;
  route: Route;
  query: { view?: unknown; stop?: unknown; from?: unknown };
  quiz?: { criteria: string; back: string };
  localBack?: boolean;
}) {
  const stops = routePlaces(route);
  const grid = query.view === "grid";
  const position = typeof query.stop === "string" ? Number(query.stop) : 0;
  const selected =
    Number.isInteger(position) && position >= 0 && position < stops.length
      ? position
      : 0;
  const fromSaved = !quiz && query.from === "saved";
  const back =
    quiz?.back ?? (fromSaved ? `/${locale}/saved?view=routes` : undefined);
  return (
    <Shell>
      <Heading
        variant={route.editorial ? "editorial" : "detail"}
        actionPosition="brand"
        actions={
          back && (
            <PressLink
              href={back}
              local={localBack}
              className="round-action"
              aria-label={labels[locale].back}
            >
              <Art name="back" width={20} height={20} />
            </PressLink>
          )
        }
        title={
          route.id === "trail-to-quiet-plateau" && locale === "en" ? (
            <>
              Trail to
              <br />
              Quiet Plateau
            </>
          ) : (
            route.title[locale]
          )
        }
      />
      {route.editorial && (
        <p className="route-tags">
          {route.tags.map((tag) => tag[locale]).join(" · ")}
        </p>
      )}
      <RouteStops
        key={`${route.id}:${grid}:${selected}`}
        locale={locale}
        slug={route.id}
        stops={stops}
        grid={grid}
        selected={selected}
        quizQuery={quiz?.criteria}
        fromSaved={fromSaved}
        summary={routeSummary(route, locale, stops)}
        schedule={route.editorial?.itinerary.map(({ id, at, label }) => ({
          id,
          at,
          label: label[locale],
        }))}
      />
    </Shell>
  );
}
