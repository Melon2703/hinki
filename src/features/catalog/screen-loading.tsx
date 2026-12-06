"use client";

import { LoadingRows } from "@/components/loading-rows";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { LibraryTabs } from "@/features/library/library-tabs";
import {
  catalogLocale,
  labels,
  placeKind,
  places,
  routes,
  routePlaces,
  type Locale,
  type Place,
  type Route,
} from "./mock-catalog";
import { routeSummary } from "./route-detail";
import { Art, Flower, Heading, Scenery, Shell, Wordmark } from "./presentation";

export function ScreenLoading({
  screen,
}: {
  screen: "saved" | "place" | "route";
}) {
  const path = usePathname().split("/");
  const locale = catalogLocale(path[1]);
  const slug = path.at(-1);

  if (screen === "saved")
    return (
      <Shell>
        <Heading title={labels[locale].saved} />
        <div className="library-content">
          <LibraryTabs locale={locale} show="places" />
          <LoadingRows controls={2} />
        </div>
      </Shell>
    );

  if (screen === "place") {
    const place = places.find(({ id }) => id === slug);
    return (
      <Suspense fallback={<PlaceFallback locale={locale} place={place} />}>
        <PlaceLoading
          locale={locale}
          place={place}
          inQuiz={path[2] === "quiz"}
        />
      </Suspense>
    );
  }

  const route = routes.find(({ id }) => id === slug);
  return (
    <Suspense fallback={<RouteFallback locale={locale} route={route} />}>
      <RouteLoading locale={locale} route={route} />
    </Suspense>
  );
}

function PlaceLoading({
  locale,
  place,
  inQuiz,
}: {
  locale: Locale;
  place?: Place;
  inQuiz: boolean;
}) {
  const query = useSearchParams();
  const from = query.get("from");
  const route =
    place &&
    routes.find(
      (item) =>
        item.id === query.get("route") && item.stopIds.includes(place.id),
    );
  const canMarkVisited =
    !inQuiz &&
    (route
      ? from === "saved-route"
      : from === "saved" || (from === "collection" && query.has("collection")));
  return (
    <PlaceFallback
      locale={locale}
      place={place}
      canMarkVisited={canMarkVisited}
    />
  );
}

function PlaceFallback({
  locale,
  place,
  canMarkVisited = false,
}: {
  locale: Locale;
  place?: Place;
  canMarkVisited?: boolean;
}) {
  return (
    <Shell detail>
      <div className="place-hero">
        <Scenery
          terrain={place?.editorial ? undefined : place?.terrain}
          slot="hero"
          eager
        />
      </div>
      <article className="place-sheet" aria-busy="true">
        <Flower clipped />
        {place ? (
          <h1 className="place-title">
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
        ) : (
          <div className="place-title skeleton skeleton-title" />
        )}
        <div
          className="place-actions"
          data-visit-enabled={canMarkVisited || undefined}
          aria-hidden="true"
        >
          <span className="round-action skeleton" />
          {canMarkVisited && <span className="round-action skeleton" />}
          <span className="round-action skeleton" />
        </div>
        <div className="sheet-content">
          {place && (
            <>
              <p className="place-category">{placeKind(place, locale)}</p>
              <p className="place-description">{place.description[locale]}</p>
            </>
          )}
          {place && (
            <div className="metadata">
              {!place.editorial && (
                <span>
                  <Art name="walk" width={20} height={20} />
                  {locale === "en" ? "On foot" : "Пешком"}
                </span>
              )}
              <span>
                <Art name="duration" width={20} height={20} />
                {place.minutes} {labels[locale].minute}
              </span>
            </div>
          )}
          <div className="detail-sections" aria-hidden="true">
            {[0, 1].map((section) => (
              <section key={section} className="skeleton-copy">
                <span className="skeleton skeleton-line skeleton-short" />
                <span className="skeleton skeleton-line" />
                <span className="skeleton skeleton-line skeleton-short" />
              </section>
            ))}
          </div>
        </div>
      </article>
    </Shell>
  );
}

function RouteLoading({ locale, route }: { locale: Locale; route?: Route }) {
  const query = useSearchParams();
  return (
    <RouteFallback
      locale={locale}
      route={route}
      grid={query.get("view") === "grid"}
      stop={Number(query.get("stop"))}
    />
  );
}

function RouteFallback({
  locale,
  route,
  grid = false,
  stop = 0,
}: {
  locale: Locale;
  route?: Route;
  grid?: boolean;
  stop?: number;
}) {
  const places = route ? routePlaces(route) : [];
  const selected = places[stop] ?? places[0];
  return (
    <Shell>
      {route ? (
        <Heading
          variant={route.editorial ? "editorial" : "detail"}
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
      ) : (
        <header className="screen-heading screen-heading--detail">
          <Wordmark />
          <div className="skeleton skeleton-title" />
        </header>
      )}
      <div aria-busy="true">
        {route?.editorial && (
          <p className="route-tags">
            {route.tags.map((tag) => tag[locale]).join(" · ")}
          </p>
        )}
        <div
          className={
            route?.editorial
              ? "route-options route-options--scheduled"
              : "route-options"
          }
        >
          {route ? (
            <p>{routeSummary(route, locale, places)}</p>
          ) : (
            <span className="skeleton skeleton-line" />
          )}
          <div className="route-detail-actions" aria-hidden="true">
            {route?.editorial && (
              <span className="round-action schedule-trigger skeleton" />
            )}
            <span
              className={
                route?.editorial
                  ? "round-action bookmark-detail-compact skeleton"
                  : "round-action bookmark-standard skeleton"
              }
            />
            <span className="round-action route-switch skeleton" />
          </div>
        </div>
        {grid ? (
          <div className="stop-grid" aria-hidden="true">
            {places.slice(0, 2).map((place, index) => (
              <div className="catalog-card place-card grid-card" key={place.id}>
                <div className="card-link">
                  <div className="press-visual">
                    <Scenery
                      terrain={place.editorial ? undefined : place.terrain}
                      slot="grid"
                      eager
                    />
                    <span className="stop-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="card-copy">
                      <h2>{place.title[locale]}</h2>
                      <p>
                        {place.minutes} {labels[locale].minute} ·{" "}
                        {placeKind(place, locale)}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="card-bookmark">
                  <span className="skeleton skeleton-mark" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="stop-track" aria-hidden="true">
            <div className="catalog-card carousel-card skeleton">
              <Scenery
                terrain={selected?.editorial ? undefined : selected?.terrain}
                slot="carousel"
                eager
              />
              <div className="carousel-copy">
                {selected ? (
                  <h2>{selected.title[locale]}</h2>
                ) : (
                  <span className="skeleton skeleton-line skeleton-short" />
                )}
                {selected && (
                  <span>
                    {selected.minutes} {labels[locale].minute}
                  </span>
                )}
              </div>
              <div className="carousel-actions">
                <span className="skeleton skeleton-cta" />
                <span className="round-action bookmark-standard skeleton" />
              </div>
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
