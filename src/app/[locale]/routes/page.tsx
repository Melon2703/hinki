import { catalogLocale, labels, routes } from "@/features/catalog/mock-catalog";
import { Heading, RouteCard, Shell } from "@/features/catalog/presentation";

export default async function Routes({
  params,
}: PageProps<"/[locale]/routes">) {
  const locale = catalogLocale((await params).locale);
  return (
    <Shell active="routes" locale={locale}>
      <Heading title={labels[locale].routes} />
      <div className="catalog-list">
        {routes.map((route) => (
          <RouteCard
            key={route.id}
            route={route}
            locale={locale}
            href={`/${locale}/routes/${route.id}`}
          />
        ))}
      </div>
    </Shell>
  );
}
