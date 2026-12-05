import { labels, type Locale, type Place } from "./mock-catalog";
import { Art, Flower, placeKind, Scenery, Shell } from "./presentation";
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
  return (
    <Shell
      detail
      active={inQuiz ? "quiz" : fromSaved ? "saved" : "places"}
      locale={locale}
    >
      <div className="place-hero">
        <Scenery terrain={place.terrain} />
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
