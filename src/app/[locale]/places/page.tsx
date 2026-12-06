import { catalogLocale, labels, places } from "@/features/catalog/mock-catalog";
import { Heading, PlaceCard, Shell } from "@/features/catalog/presentation";

export default async function Places({
  params,
}: PageProps<"/[locale]/places">) {
  const locale = catalogLocale((await params).locale);
  return (
    <Shell>
      <Heading primary title={labels[locale].places} />
      <div className="catalog-list place-list">
        {places.map((place, index) => (
          <PlaceCard
            key={place.id}
            place={place}
            eager={index === 0}
            locale={locale}
            href={`/${locale}/places/${place.id}`}
          />
        ))}
      </div>
    </Shell>
  );
}
