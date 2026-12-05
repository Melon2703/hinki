import { catalogLocale, labels, places } from "@/features/catalog/mock-catalog";
import { Heading, PlaceCard, Shell } from "@/features/catalog/presentation";

export default async function Places({
  params,
}: PageProps<"/[locale]/places">) {
  const locale = catalogLocale((await params).locale);
  return (
    <Shell active="places" locale={locale}>
      <Heading title={labels[locale].places} />
      <div className="catalog-list place-list">
        {places.map((place) => (
          <PlaceCard
            key={place.id}
            place={place}
            locale={locale}
            href={`/${locale}/places/${place.id}`}
          />
        ))}
      </div>
    </Shell>
  );
}
