import { PressLink } from "@/components/press-feedback";
import { FlowerArtwork } from "@/components/brand-artwork";
import { routeCoverTerrain, terrainPhotos } from "./photos";
export { Art } from "@/components/art";
import Image from "next/image";
import type { ReactNode } from "react";
import { Bookmark } from "@/features/library/bookmarks";
import {
  labels,
  placeKind,
  type Locale,
  type Place,
  type Route,
} from "./mock-catalog";

export function Flower({ clipped = false }: { clipped?: boolean }) {
  return (
    <div
      className={clipped ? "flower-clip" : "flower-layer"}
      aria-hidden="true"
    >
      <div className="flower">
        <FlowerArtwork />
      </div>
    </div>
  );
}

export function Shell({
  children,
  detail = false,
  quizLayout = false,
}: {
  children: ReactNode;
  detail?: boolean;
  quizLayout?: boolean;
}) {
  return (
    <div
      className={
        detail
          ? "shell detail-shell"
          : quizLayout
            ? "shell quiz-shell"
            : "shell"
      }
    >
      <main>{children}</main>
    </div>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <span className="sr-only">mimi</span>
    </span>
  );
}

export function Heading({
  title,
  variant = "section",
  actions,
  actionPosition = "title",
}: {
  title: ReactNode;
  variant?: "section" | "detail" | "editorial" | "result";
  actions?: ReactNode;
  actionPosition?: "title" | "brand";
}) {
  return (
    <header
      className={`screen-heading screen-heading--${variant}${actions ? ` screen-heading--action screen-heading--${actionPosition}-action` : ""}`}
    >
      <Wordmark />
      <h1>{title}</h1>
      {actions && <div className="screen-heading-actions">{actions}</div>}
    </header>
  );
}

const scenerySizes = {
  catalog: "(max-width: 390px) calc(100vw - 60px), 330px",
  grid: "(max-width: 390px) calc(50vw - 37px), 158px",
  carousel: "(max-width: 390px) calc(100vw - 88px), 302px",
  hero: "(max-width: 390px) 100vw, 390px",
};

export function Scenery({
  terrain,
  slot = "catalog",
  eager = false,
}: {
  terrain?: Place["terrain"];
  slot?: keyof typeof scenerySizes;
  eager?: boolean;
}) {
  return (
    <span className="scenery" aria-hidden="true">
      {terrain && (
        <Image
          src={terrainPhotos[terrain]}
          alt=""
          fill
          sizes={scenerySizes[slot]}
          loading={eager ? "eager" : undefined}
        />
      )}
    </span>
  );
}

export function PlaceCard({
  place,
  locale,
  href,
  index,
  carousel = false,
  anchor,
  eager = false,
}: {
  place: Place;
  locale: Locale;
  href: string;
  index?: number;
  carousel?: boolean;
  anchor?: string;
  eager?: boolean;
}) {
  return (
    <article
      id={anchor}
      className={
        carousel
          ? "catalog-card place-card carousel-card"
          : index === undefined
            ? "catalog-card place-card catalog-place"
            : "catalog-card place-card grid-card"
      }
    >
      {carousel ? (
        <>
          <Scenery
            terrain={place.editorial ? undefined : place.terrain}
            slot="carousel"
            eager={eager}
          />
          <div className="carousel-copy">
            <h2>
              {place.id === "stone-arch" && locale === "en" ? (
                <>
                  Stone
                  <br />
                  Arch
                </>
              ) : (
                place.title[locale]
              )}
            </h2>
            <span>
              {place.minutes} {labels[locale].minute}
            </span>
          </div>
          <div className="carousel-actions">
            <PressLink href={href} aria-label={place.title[locale]}>
              {labels[locale].detail}
            </PressLink>
            <Bookmark id={place.id} locale={locale} />
          </div>
        </>
      ) : (
        <>
          <PressLink
            href={href}
            className="card-link"
            aria-label={place.title[locale]}
          >
            <Scenery
              terrain={place.editorial ? undefined : place.terrain}
              slot={index === undefined ? "catalog" : "grid"}
              eager={eager}
            />
            {index !== undefined && (
              <span className="stop-number">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
            <div className="card-copy">
              <h2>{place.title[locale]}</h2>
              <p>
                {place.minutes} {labels[locale].minute} ·{" "}
                {placeKind(place, locale)}
              </p>
            </div>
          </PressLink>
          <div className="card-bookmark">
            <Bookmark id={place.id} locale={locale} size="compact" />
          </div>
        </>
      )}
    </article>
  );
}

export { placeKind } from "./mock-catalog";

export function RouteCard({
  route,
  locale,
  href,
  eager = false,
}: {
  route: Route;
  locale: Locale;
  href: string;
  eager?: boolean;
}) {
  const hours = Math.floor(route.durationMinutes / 60);
  const minutes = route.durationMinutes % 60;
  const duration = [
    hours ? `${hours} ${locale === "en" ? "hr" : "ч"}` : "",
    minutes || !hours ? `${minutes} ${labels[locale].minute}` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const stops = route.stopIds.length;
  const summary =
    locale === "en"
      ? `${stops} ${stops === 1 ? "stop" : "stops"} · ${route.departureLabel.en} · ${duration}`
      : `Остановок: ${stops} · ${route.departureLabel.ru} · ${duration}`;
  return (
    <article className="catalog-card route-preview">
      <PressLink className="card-link" href={href}>
        <Scenery
          eager={eager}
          terrain={routeCoverTerrain(route) ?? undefined}
        />
        <div className="card-copy">
          <h2>{route.title[locale]}</h2>
          <p>{summary}</p>
        </div>
      </PressLink>
      <div className="card-bookmark">
        <Bookmark id={route.id} locale={locale} kind="route" size="compact" />
      </div>
    </article>
  );
}
