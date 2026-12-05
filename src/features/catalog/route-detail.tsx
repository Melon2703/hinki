import Link from "next/link";
import { labels, routePlaces, type Locale, type Route } from "./mock-catalog";
import { Art, Heading, Shell } from "./presentation";
import { RouteStops } from "./route-stops";

export function RouteDetail({
  locale,
  route,
  query,
  quiz,
}: {
  locale: Locale;
  route: Route;
  query: { view?: unknown; stop?: unknown };
  quiz?: { criteria: string; back: string };
}) {
  const stops = routePlaces(route);
  const grid = query.view === "grid";
  const position = typeof query.stop === "string" ? Number(query.stop) : 0;
  const selected =
    Number.isInteger(position) && position >= 0 && position < stops.length
      ? position
      : 0;
  const minutes = stops.reduce((total, stop) => total + stop.minutes, 0);
  const count =
    locale === "en" ? `${stops.length} stops` : `Остановок: ${stops.length}`;
  const routeInfo =
    locale === "en"
      ? grid
        ? "In walking order"
        : `On foot · ${minutes} min at the stops`
      : grid
        ? "По порядку"
        : `Пешком · ${minutes} мин на остановках`;
  return (
    <Shell active={quiz ? "quiz" : "routes"} locale={locale}>
      {quiz && (
        <Link
          href={quiz.back}
          className="round-action quiz-back"
          aria-label={labels[locale].back}
        >
          <Art name="back" width={24} height={24} />
        </Link>
      )}
      <Heading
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
      <RouteStops
        key={`${route.id}:${grid}:${selected}`}
        locale={locale}
        slug={route.id}
        stops={stops}
        grid={grid}
        selected={selected}
        quizQuery={quiz?.criteria}
        summary={`${count} · ${routeInfo}`}
      />
    </Shell>
  );
}
