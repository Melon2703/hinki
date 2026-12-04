import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Bookmark } from "@/features/library/bookmarks";
import { labels, placeKind, type Locale, type Place } from "./mock-catalog";

const sections = ["home", "routes", "places", "saved"] as const;
type Section = (typeof sections)[number];

export function Art({
  name,
  width,
  height,
}: {
  name: string;
  width: number;
  height: number;
}) {
  return (
    <Image
      src={`/mimi/${name}.svg`}
      alt=""
      width={width}
      height={height}
      unoptimized
    />
  );
}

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
}: {
  locale: Locale;
  active: Section;
  children: ReactNode;
  detail?: boolean;
}) {
  const t = labels[locale];
  return (
    <div className={detail ? "shell detail-shell" : "shell"}>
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
            <Art
              name={active === section ? `${section}-active` : section}
              width={active === section ? 48 : 24}
              height={active === section ? 48 : 24}
            />
          </Link>
        ))}
      </nav>
      <span aria-hidden="true" className="home-indicator" />
    </div>
  );
}

export function Heading({ title }: { title: ReactNode }) {
  return (
    <header className="screen-heading">
      <div className="wordmark">
        <Art name="mimi" width={67} height={27} />
        <span className="sr-only">mimi</span>
      </div>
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
}: {
  place: Place;
  locale: Locale;
  href: string;
  index?: number;
  carousel?: boolean;
}) {
  return (
    <article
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
