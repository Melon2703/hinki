import { catalogLocale, labels, routes } from "@/features/catalog/mock-catalog";
import { Heading, RouteCard, Shell } from "@/features/catalog/presentation";

export default async function Routes({
  params,
}: PageProps<"/[locale]/routes">) {
  const locale = catalogLocale((await params).locale);
  return (
    <Shell>
      <Heading primary title={labels[locale].routes} />
      <div className="catalog-list">
        {routes.map((route, index) => (
          <RouteCard
            key={route.id}
            route={route}
            eager={index === 0}
            locale={locale}
            href={`/${locale}/routes/${route.id}`}
          />
        ))}
      </div>
    </Shell>
  );
}
