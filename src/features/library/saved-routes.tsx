"use client";

import { LoadingRows } from "@/components/loading-rows";

import { PressLink, PressButton } from "@/components/press-feedback";

import { Art } from "@/components/art";
import {
  routes,
  routePlaces,
  type Locale,
} from "@/features/catalog/mock-catalog";
import { PlaceRowCopy } from "./place-row-copy";
import { Bookmark } from "./bookmarks";
import { LibraryEmpty } from "./library-empty";
import { libraryMarks, useLibraryMarks } from "./library-marks";

export function SavedRoutes({ locale }: { locale: Locale }) {
  const saved = useLibraryMarks("route");
  const visited = new Set(useLibraryMarks("visited") ?? []);
  const en = locale === "en";
  if (saved === undefined) return <LoadingRows />;
  if (saved === null)
    return (
      <>
        <LibraryEmpty
          title={
            en ? "Saved routes couldn’t load" : "Не удалось загрузить маршруты"
          }
          copy={
            en
              ? "Check browser storage permissions and try again"
              : "Проверьте доступ к хранилищу браузера и попробуйте снова"
          }
        />
        <PressButton
          className="primary-action"
          type="button"
          onAction={libraryMarks.route.refresh}
        >
          {en ? "Try again" : "Повторить"}
        </PressButton>
      </>
    );
  if (saved.length === 0)
    return (
      <>
        <LibraryEmpty
          title={en ? "No saved routes yet" : "Пока нет сохранённых маршрутов"}
          copy={
            en
              ? "Tap the bookmark on a route to keep it here"
              : "Нажмите на закладку в маршруте, чтобы сохранить его здесь"
          }
        />
        <PressLink className="primary-action" href={`/${locale}/routes`}>
          {en ? "Browse routes" : "Смотреть маршруты"}
        </PressLink>
      </>
    );
  return (
    <ul className="catalog-list">
      {routes
        .filter((route) => saved.includes(route.id))
        .map((route) => (
          <li className="saved-row" key={route.id}>
            <PressLink
              className="library-row-main"
              href={`/${locale}/routes/${route.id}?from=saved`}
            >
              <PlaceRowCopy
                place={routePlaces(route)[0]}
                title={route.title[locale]}
                locale={locale}
                facts={
                  en
                    ? `${route.stopIds.length} stops`
                    : `Остановок: ${route.stopIds.length}`
                }
              />
            </PressLink>
            <div className="saved-mark-actions">
              {route.stopIds.length > 0 &&
                route.stopIds.every((id) => visited.has(id)) && (
                  <span
                    className="saved-route-complete"
                    role="img"
                    aria-label={
                      en ? "All places visited" : "Все места посещены"
                    }
                  >
                    <Art name="success-checked" width={16} height={16} />
                  </span>
                )}
              <Bookmark id={route.id} locale={locale} kind="route" removeOnly />
            </div>
          </li>
        ))}
    </ul>
  );
}
