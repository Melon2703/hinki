import { notFound } from "next/navigation";
import {
  catalogLocale,
  routePlaces,
  routes,
} from "@/features/catalog/mock-catalog";
import { Heading, Shell } from "@/features/catalog/presentation";
import { RouteStops } from "@/features/catalog/route-stops";

export default async function RoutePage({
  params,
  searchParams,
}: PageProps<"/[locale]/routes/[slug]">) {
  const { slug, locale: param } = await params;
  const locale = catalogLocale(param);
  const route = routes.find((entry) => entry.id === slug);
  if (!route) notFound();
  const query = await searchParams;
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
    <Shell active="routes" locale={locale}>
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
        key={`${slug}:${grid}:${selected}`}
        locale={locale}
        slug={slug}
        stops={stops}
        grid={grid}
        selected={selected}
        summary={`${count} · ${routeInfo}`}
      />
    </Shell>
  );
}
