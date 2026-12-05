import { Art } from "@/components/art";
export { Art } from "@/components/art";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { QuizIcon } from "@/features/quiz/quiz-icon";
import { Bookmark } from "@/features/library/bookmarks";
import {
  labels,
  placeKind,
  routePlaces,
  type Locale,
  type Place,
  type Route,
} from "./mock-catalog";

const sections = ["home", "routes", "places", "quiz", "saved"] as const;
type Section = (typeof sections)[number];

export function Flower({ clipped = false }: { clipped?: boolean }) {
  return (
    <div
      className={clipped ? "flower-clip" : "flower-layer"}
      aria-hidden="true"
    >
      <div className="flower">
        <Art name="flower-detail" width={392} height={296} />
      </div>
    </div>
  );
}

export function Shell({
  locale,
  active,
  children,
  detail = false,
  quizLayout = false,
}: {
  locale: Locale;
  active: Section;
  children: ReactNode;
  detail?: boolean;
  quizLayout?: boolean;
}) {
  const t = labels[locale];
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
      {!detail && <Flower />}
      <main>{children}</main>
      <nav className="capsule" aria-label={t.home}>
        {sections.map((section) => (
          <Link
            key={section}
            href={`/${locale}${section === "home" ? "" : "/" + section}`}
            aria-label={t[section]}
            aria-current={active === section ? "page" : undefined}
          >
            {section === "quiz" ? (
              <QuizIcon name="compass" active={active === "quiz"} />
            ) : (
              <Art
                name={active === section ? `${section}-active` : section}
                width={active === section ? 48 : 24}
                height={active === section ? 48 : 24}
              />
            )}
          </Link>
        ))}
      </nav>
      <span aria-hidden="true" className="home-indicator" />
    </div>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <Art name="mimi" width={67} height={27} />
      <span className="sr-only">mimi</span>
    </span>
  );
}

export function Heading({ title }: { title: ReactNode }) {
  return (
    <header className="screen-heading">
      <Wordmark />
      <h1>{title}</h1>
    </header>
  );
}

export function Scenery({ terrain }: { terrain: Place["terrain"] }) {
  return (
    <span className="scenery" aria-hidden="true">
      <Image
        src={`/mimi/${terrain}.png`}
        alt=""
        fill
        sizes="(max-width: 560px) 100vw, 560px"
      />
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
}: {
  place: Place;
  locale: Locale;
  href: string;
  index?: number;
  carousel?: boolean;
  anchor?: string;
}) {
  return (
    <article
      id={anchor}
      className={
        carousel
          ? "catalog-card place-card carousel-card"
          : "catalog-card place-card"
      }
    >
      {carousel ? (
        <>
          <Scenery terrain={place.terrain} />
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
            <Link href={href} aria-label={place.title[locale]}>
              {labels[locale].detail}
            </Link>
            <Bookmark id={place.id} locale={locale} />
          </div>
        </>
      ) : (
        <>
          <Link
            href={href}
            className="card-link"
            aria-label={place.title[locale]}
          >
            <Scenery terrain={place.terrain} />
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
          </Link>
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
}: {
  route: Route;
  locale: Locale;
  href: string;
}) {
  const minutes = routePlaces(route).reduce(
    (total, place) => total + place.minutes,
    0,
  );
  return (
    <article className="catalog-card route-preview">
      <Link className="card-link" href={href}>
        <Scenery
          terrain={route.id === "trail-to-quiet-plateau" ? "green" : "water"}
        />
        <div className="card-copy">
          <h2>{route.title[locale]}</h2>
          <p>
            {locale === "en"
              ? `${route.stopIds.length} stops · On foot · ${minutes} min at the stops`
              : `Остановок: ${route.stopIds.length} · Пешком · ${minutes} мин на остановках`}
          </p>
        </div>
      </Link>
      <div className="card-bookmark">
        <Bookmark id={route.id} locale={locale} kind="route" size="compact" />
      </div>
    </article>
  );
}
