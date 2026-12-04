"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { labels, places, type Locale } from "@/features/catalog/mock-catalog";

import { LibraryEmpty } from "./library-empty";
import { PlaceRowCopy } from "./place-row-copy";
import { RemoveAction } from "./remove-action";

const key = "mimi:mock-bookmarks:v1";
const event = "mimi:bookmarks";
const storageError = "!";
const ids = new Set(places.map((place) => place.id));

function read() {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return storageError;
  }
}

function subscribe(update: () => void) {
  window.addEventListener(event, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(event, update);
    window.removeEventListener("storage", update);
  };
}

function decode(value: string | null) {
  if (value === null || value === storageError) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (
      !Array.isArray(parsed) ||
      !parsed.every((id): id is string => typeof id === "string")
    )
      return null;
    return [...new Set(parsed.filter((id) => ids.has(id)))];
  } catch {
    return null;
  }
}

export function useSavedPlaceIds() {
  const snapshot = useSyncExternalStore(subscribe, read, () => null);
  return snapshot === null ? undefined : decode(snapshot);
}

export function retrySavedPlaces() {
  window.dispatchEvent(new Event(event));
}

export function readSavedPlaceIds() {
  return decode(read());
}

export function Bookmark({
  id,
  locale,
  size = "standard",
  removeOnly = false,
}: {
  id: string;
  locale: Locale;
  size?: "compact" | "standard" | "hero";
  removeOnly?: boolean;
}) {
  const snapshot = useSyncExternalStore(subscribe, read, () => null);
  const saved = decode(snapshot)?.includes(id) ?? false;
  const [failed, setFailed] = useState(false);
  const t = labels[locale];
  function changeBookmark() {
    try {
      const current = readSavedPlaceIds();
      if (!current) throw new Error("Storage unavailable");
      const next =
        removeOnly || current.includes(id)
          ? current.filter((entry) => entry !== id)
          : [...current, id];
      localStorage.setItem(key, JSON.stringify(next));
      setFailed(false);
      retrySavedPlaces();
    } catch {
      setFailed(true);
    }
  }
  return (
    <span className="bookmark-control">
      {removeOnly ? (
        <RemoveAction
          label={t.remove}
          onClick={changeBookmark}
          disabled={snapshot === null}
        />
      ) : (
        <button
          type="button"
          className={`round-action bookmark-button bookmark-${size}`}
          aria-pressed={saved}
          aria-label={saved ? t.remove : t.save}
          disabled={snapshot === null}
          onClick={changeBookmark}
        >
          <Image
            src={`/mimi/bookmark-${size === "compact" ? "compact" : "hero"}${saved ? "-saved" : ""}.svg`}
            alt=""
            width={size === "compact" ? 19 : 23}
            height={size === "compact" ? 19 : 23}
            unoptimized
          />
        </button>
      )}
      {failed && (
        <span className="save-error" role="alert">
          {t.storage}
        </span>
      )}
    </span>
  );
}

export function SavedPlaces({ locale }: { locale: Locale }) {
  const snapshot = useSyncExternalStore(subscribe, read, () => null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (retry) retrySavedPlaces();
  }, [retry]);
  const saved = decode(snapshot);
  const t = labels[locale];
  if (snapshot === null) return <div aria-busy="true" />;
  if (!saved)
    return (
      <>
        <div className="state-icon">
          <Image src="/mimi/alert.svg" alt="" width={24} height={24} />
        </div>
        <h2 className="state-title">
          {locale === "en"
            ? "Saved places couldn’t load"
            : "Не удалось загрузить сохранённое"}
        </h2>
        <p className="state-copy">
          {locale === "en"
            ? "Check browser storage permissions and try again"
            : "Проверьте доступ к хранилищу браузера и попробуйте снова"}
        </p>
        <button className="primary-action" onClick={() => setRetry(retry + 1)}>
          {locale === "en" ? "Try again" : "Повторить"}
        </button>
        <Link className="secondary-action" href={`/${locale}/places`}>
          {t.browse}
        </Link>
      </>
    );
  if (!saved.length)
    return (
      <>
        <LibraryEmpty
          title={t.empty}
          copy={
            locale === "en"
              ? "Tap the bookmark on a place to keep it here for later"
              : "Нажмите на закладку у места, чтобы вернуться к нему позже"
          }
        />
        <Link className="primary-action" href={`/${locale}/places`}>
          {t.browse}
        </Link>
      </>
    );
  return (
    <ul className="catalog-list">
      {places
        .filter((place) => saved.includes(place.id))
        .map((place) => (
          <li className="saved-row" key={place.id}>
            <Link href={`/${locale}/places/${place.id}?from=saved`}>
              <PlaceRowCopy place={place} locale={locale} />
            </Link>
            <Bookmark id={place.id} locale={locale} removeOnly />
          </li>
        ))}
    </ul>
  );
}
