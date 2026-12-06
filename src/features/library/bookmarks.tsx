"use client";

import { Art } from "@/components/art";
import { LoadingRows } from "@/components/loading-rows";

import { PressLink, PressButton } from "@/components/press-feedback";

import Image from "next/image";
import { useState } from "react";
import { labels, places, type Locale } from "@/features/catalog/mock-catalog";

import { LibraryEmpty } from "./library-empty";
import { PlaceRowCopy } from "./place-row-copy";
import { RemoveAction } from "./remove-action";

import { libraryMarks, useLibraryMarks } from "./library-marks";
import { VisitButton } from "./visit-button";

export function useSavedPlaceIds() {
  return useLibraryMarks("place");
}

export const retrySavedPlaces = libraryMarks.place.refresh;
export function readSavedPlaceIds() {
  return libraryMarks.place.decode(libraryMarks.place.read());
}

export function Bookmark({
  id,
  locale,
  size = "standard",
  removeOnly = false,
  kind = "place",
  detailCompact = false,
}: {
  id: string;
  locale: Locale;
  size?: "compact" | "standard" | "hero";
  removeOnly?: boolean;
  kind?: "place" | "route";
  detailCompact?: boolean;
}) {
  const marks = useLibraryMarks(kind);
  const saved = marks?.includes(id) ?? false;
  const [failed, setFailed] = useState(false);
  const t = labels[locale];
  const saveLabel =
    kind === "place"
      ? t.save
      : locale === "en"
        ? "Save route"
        : "Сохранить маршрут";
  const removeLabel =
    kind === "place"
      ? t.remove
      : locale === "en"
        ? "Remove saved route"
        : "Убрать сохранённый маршрут";
  function changeBookmark() {
    try {
      libraryMarks[kind].toggle(id, removeOnly);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return (
    <span className="bookmark-control">
      {removeOnly ? (
        <RemoveAction
          label={removeLabel}
          onClick={changeBookmark}
          disabled={marks === undefined}
        />
      ) : (
        <PressButton
          type="button"
          className={`round-action bookmark-button bookmark-${size}${detailCompact ? " bookmark-detail-compact" : ""}`}
          aria-pressed={marks === undefined ? undefined : saved}
          data-mark-pending={marks === undefined || undefined}
          aria-label={saved ? removeLabel : saveLabel}
          disabled={marks === undefined}
          onAction={changeBookmark}
        >
          <span className="state-artwork">
            {[false, true].map((marked) => (
              <Image
                key={String(marked)}
                data-state-artwork={marked ? "marked" : "idle"}
                src={`/mimi/bookmark-${size === "compact" ? "compact" : "hero"}${marked ? "-saved.svg" : ".svg"}`}
                alt=""
                width={detailCompact ? 16 : size === "compact" ? 19 : 23}
                height={detailCompact ? 16 : size === "compact" ? 19 : 23}
                unoptimized
              />
            ))}
          </span>
        </PressButton>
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
  const saved = useSavedPlaceIds();
  const t = labels[locale];
  if (saved === undefined) return <LoadingRows controls={2} />;
  if (!saved)
    return (
      <>
        <div className="library-state library-state--error">
          <div className="state-icon">
            <Art name="alert" width={24} height={24} eager />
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
        </div>
        <PressButton className="primary-action" onAction={retrySavedPlaces}>
          {locale === "en" ? "Try again" : "Повторить"}
        </PressButton>
        <PressLink className="secondary-action" href={`/${locale}/places`}>
          {t.browse}
          <Art name="places" width={20} height={20} eager />
        </PressLink>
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
        <PressLink className="primary-action" href={`/${locale}/places`}>
          {t.browse}
        </PressLink>
      </>
    );
  return (
    <ul className="catalog-list">
      {places
        .filter((place) => saved.includes(place.id))
        .map((place) => (
          <li className="saved-row saved-place-row" key={place.id}>
            <PressLink href={`/${locale}/places/${place.id}?from=saved`}>
              <PlaceRowCopy place={place} locale={locale} />
            </PressLink>
            <div className="saved-mark-actions">
              <VisitButton
                id={place.id}
                locale={locale}
                title={place.title[locale]}
                compact
              />
              <Bookmark id={place.id} locale={locale} removeOnly />
            </div>
          </li>
        ))}
    </ul>
  );
}
