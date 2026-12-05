import { notFound } from "next/navigation";
import { catalogLocale, places, routes } from "@/features/catalog/mock-catalog";
import { PlaceDetail } from "@/features/catalog/place-detail";

export default async function PlacePage({
  params,
  searchParams,
}: PageProps<"/[locale]/places/[slug]">) {
  const { slug, locale: param } = await params;
  const locale = catalogLocale(param);
  const place = places.find((entry) => entry.id === slug);
  if (!place) notFound();
  const query = await searchParams;
  const route = routes.find(
    (item) => item.id === query.route && item.stopIds.includes(slug),
  );
  const fallback = query.from === "saved" ? "saved" : "places";
  const fromSavedRoute = Boolean(route && query.from === "saved-route");
  const collection =
    query.from === "collection" && typeof query.collection === "string"
      ? query.collection
      : undefined;
  const back = route
    ? `/${locale}/routes/${route.id}?view=${query.view === "grid" ? "grid" : "carousel"}&stop=${route.stopIds.indexOf(slug)}${fromSavedRoute ? "&from=saved" : ""}`
    : collection !== undefined
      ? `/${locale}/saved?view=collections&collection=${encodeURIComponent(collection)}`
      : `/${locale}/${fallback}`;
  return (
    <PlaceDetail
      locale={locale}
      place={place}
      back={back}
      fromSaved={
        fromSavedRoute ||
        (!route && (query.from === "saved" || collection !== undefined))
      }
    />
  );
}
