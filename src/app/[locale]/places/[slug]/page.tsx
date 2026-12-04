import { notFound } from "next/navigation";
import {
  catalogLocale,
  labels,
  places,
  routes,
} from "@/features/catalog/mock-catalog";
import {
  Art,
  Flower,
  placeKind,
  Scenery,
  Shell,
} from "@/features/catalog/presentation";
import { PlaceActions } from "@/features/catalog/place-actions";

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
  const back = route
    ? `/${locale}/routes/${route.id}?view=${query.view === "grid" ? "grid" : "carousel"}&stop=${route.stopIds.indexOf(slug)}`
    : typeof query.collection === "string" && query.from === "collection"
      ? `/${locale}/saved?view=collections&collection=${encodeURIComponent(query.collection)}`
      : `/${locale}/${fallback}`;
  const t = labels[locale];
  return (
    <Shell detail active="places" locale={locale}>
      <div className="place-hero">
        <Scenery terrain={place.terrain} />
      </div>
      <article className="place-sheet">
        <Flower clipped />
        <div className="sheet-content">
          <div className="place-title-row">
            <h1>
              {slug === "stone-arch" && locale === "en" ? (
                <>
                  Stone
                  <br />
                  Arch
                </>
              ) : (
                place.title[locale]
              )}
            </h1>
            <PlaceActions back={back} id={slug} locale={locale} />
          </div>
          <p className="place-category">{placeKind(place, locale)}</p>
          <p className="place-description">{place.description[locale]}</p>
          <div className="metadata">
            <span>
              <Art name="walk" width={20} height={20} />
              {locale === "en" ? "On foot" : "Пешком"}
            </span>
            <span>
              <Art name="duration" width={20} height={20} />
              {place.minutes} {t.minute}
            </span>
          </div>
          <div className="detail-sections">
            {(locale === "en"
              ? [
                  ["What to expect", place.description.en],
                  ["Getting there", "The final approach is on foot"],
                  ["Before you go", "Current access conditions are unverified"],
                  [
                    "Practical details",
                    "Facilities and step-free access are unverified",
                  ],
                  ["Location", "External directions are unavailable"],
                ]
              : [
                  ["Что посмотреть", place.description.ru],
                  [
                    "Как добраться",
                    "Последний участок маршрута проходит пешком",
                  ],
                  ["Перед поездкой", "Текущие условия доступа не проверены"],
                  [
                    "Практические детали",
                    "Инфраструктура и безбарьерный доступ не проверены",
                  ],
                  ["Расположение", "Схема проезда недоступна"],
                ]
            ).map(([title, text]) => (
              <section key={title}>
                <h2>{title}</h2>
                <p>{text}</p>
              </section>
            ))}
          </div>
        </div>
      </article>
    </Shell>
  );
}
