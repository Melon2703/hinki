import Link from "next/link";
import {
  catalogLocale,
  labels,
  routePlaces,
  routes,
} from "@/features/catalog/mock-catalog";
import { Heading, Scenery, Shell } from "@/features/catalog/presentation";

export default async function Routes({
  params,
}: PageProps<"/[locale]/routes">) {
  const locale = catalogLocale((await params).locale);
  return (
    <Shell active="routes" locale={locale}>
      <Heading title={labels[locale].routes} />
      <div className="catalog-list">
        {routes.map((route) => {
          const stops = routePlaces(route);
          const minutes = stops.reduce((sum, place) => sum + place.minutes, 0);
          return (
            <article className="catalog-card route-preview" key={route.id}>
              <Link
                className="card-link"
                href={`/${locale}/routes/${route.id}`}
              >
                <Scenery
                  terrain={
                    route.id === "trail-to-quiet-plateau" ? "green" : "water"
                  }
                />
                <div className="card-copy">
                  <h2>{route.title[locale]}</h2>
                  <p>
                    {locale === "en"
                      ? `${route.stopIds.length} stops · On foot · ${minutes} min at the stops`
                      : `Остановок: ${route.stopIds.length} · Пешком · ${minutes} мин на остановках`}
                  </p>
                </div>
              </Link>
            </article>
          );
        })}
      </div>
    </Shell>
  );
}
