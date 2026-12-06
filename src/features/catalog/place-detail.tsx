import { PressAnchor } from "@/components/press-feedback";
import { labels, type Locale, type Place } from "./mock-catalog";
import { Art, Flower, placeKind, Scenery, Shell } from "./presentation";
import { GoogleMapsLink } from "./google-maps-link";
import { olyaPlaceGuides } from "./editorial/olya-place-guides";
import { PlaceActions } from "./place-actions";

export function PlaceDetail({
  locale,
  place,
  back,
  inQuiz = false,
  fromSaved = false,
}: {
  locale: Locale;
  place: Place;
  back: string;
  inQuiz?: boolean;
  fromSaved?: boolean;
}) {
  const t = labels[locale];
  const guide = olyaPlaceGuides[place.id];
  return (
    <Shell detail>
      <div className="place-hero">
        <Scenery
          terrain={place.editorial ? undefined : place.terrain}
          slot="hero"
          eager
        />
      </div>
      <article className="place-sheet">
        <Flower clipped />
        <div className="sheet-content">
          <div className="place-title-row">
            <h1>
              {place.id === "stone-arch" && locale === "en" ? (
                <>
                  Stone
                  <br />
                  Arch
                </>
              ) : (
                place.title[locale]
              )}
            </h1>
            <PlaceActions
              back={back}
              id={place.id}
              locale={locale}
              canMarkVisited={fromSaved && !inQuiz}
            />
          </div>
          <p className="place-category">{placeKind(place, locale)}</p>
          <p className="place-description">{place.description[locale]}</p>
          <div className="metadata">
            {!place.editorial && (
              <span>
                <Art name="walk" width={20} height={20} />
                {locale === "en" ? "On foot" : "Пешком"}
              </span>
            )}
            <span>
              <Art name="duration" width={20} height={20} />
              {place.minutes} {t.minute}
            </span>
          </div>
          <div className="detail-sections">
            {(place.editorial
              ? []
              : locale === "en"
                ? [
                    ["What to expect", place.description.en],
                    ["Getting there", "The final approach is on foot"],
                    [
                      "Before you go",
                      "Current access conditions are unverified",
                    ],
                    [
                      "Practical details",
                      "Facilities and step-free access are unverified",
                    ],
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
                  ]
            ).map(([title, text]) => (
              <section key={title}>
                <h2>{title}</h2>
                <p>{text}</p>
              </section>
            ))}
            {guide?.map(({ title, body, source }) => (
              <section key={title.en}>
                <h2>{title[locale]}</h2>
                <p>{body[locale]}</p>
                {source && (
                  <PressAnchor
                    className="secondary-action"
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {source.label[locale]}
                  </PressAnchor>
                )}
              </section>
            ))}
            <section>
              <h2>{locale === "en" ? "Location" : "Расположение"}</h2>
              {place.mapsTarget ? (
                <GoogleMapsLink locale={locale} target={place.mapsTarget} />
              ) : (
                <p>
                  {locale === "en"
                    ? "External directions are unavailable"
                    : "Схема проезда недоступна"}
                </p>
              )}
            </section>
          </div>
        </div>
      </article>
    </Shell>
  );
}
