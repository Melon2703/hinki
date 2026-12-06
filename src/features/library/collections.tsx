"use client";

import { PressLink, PressButton } from "@/components/press-feedback";

import { useSearchParams } from "next/navigation";
import { LoadingRows } from "@/components/loading-rows";
import { useEffect, useState, type ReactNode } from "react";
import {
  labels,
  places,
  type Locale,
  type Place,
} from "@/features/catalog/mock-catalog";
import { Art, Wordmark } from "@/features/catalog/presentation";
import {
  readSavedPlaceIds,
  retrySavedPlaces,
  SavedPlaces,
  useSavedPlaceIds,
} from "./bookmarks";
import { collectionCopy, placeCount } from "./collection-copy";
import {
  createCollection,
  deleteCollection,
  retryCollectionRead,
  updateCollection,
  useCollections,
  type Collection,
} from "./collections-storage";
import { PlaceRowCopy } from "./place-row-copy";
import { LibraryEmpty } from "./library-empty";
import { RemoveAction } from "./remove-action";
import { SavedRoutes } from "./saved-routes";
import { OrderedPlaces } from "./ordered-places";

type View = "routes" | "places" | "collections" | "new" | "collection" | "add";

function CollectionScreen({
  title,
  children,
  back,
  locale,
}: {
  title: string;
  children: ReactNode;
  back?: string;
  locale: Locale;
}) {
  return (
    <>
      <header className="library-top">
        {back ? (
          <PressLink
            local
            className="round-action library-back"
            href={back}
            aria-label={collectionCopy[locale].back}
          >
            <Art name="back" width={24} height={24} />
          </PressLink>
        ) : (
          <Wordmark />
        )}
      </header>
      <div className="library-content">
        <h1>{title}</h1>
        {children}
      </div>
    </>
  );
}

function LibraryState({
  icon,
  title,
  copy,
}: {
  icon: string;
  title: string;
  copy?: string;
}) {
  return (
    <div className="library-state">
      <div
        className={
          icon === "saved"
            ? "state-icon library-bookmark-marker"
            : "round-action"
        }
      >
        <Art name={icon} width={24} height={24} />
      </div>
      <h2 className="state-title">{title}</h2>
      {copy && <p className="state-copy">{copy}</p>}
    </div>
  );
}

function SaveError({ children }: { children: ReactNode }) {
  return (
    <div className="collection-error" role="alert">
      <Art name="alert" width={24} height={24} />
      <span>{children}</span>
    </div>
  );
}

function BrowsePlaces({ locale }: { locale: Locale }) {
  return (
    <PressLink className="primary-action" href={`/${locale}/places`}>
      {labels[locale].browse}
    </PressLink>
  );
}

export function LibraryView({ locale }: { locale: Locale }) {
  const query = useSearchParams();
  const id = query.get("collection") ?? undefined;
  const section = query.get("view");
  const view = id
    ? query.get("action") === "add"
      ? "add"
      : "collection"
    : section === "new" || section === "collections" || section === "routes"
      ? section
      : "places";

  return (
    <PersonalLibrary
      key={`${view}:${id ?? ""}`}
      locale={locale}
      view={view}
      id={id}
    />
  );
}

function PersonalLibrary({
  locale,
  view,
  id,
}: {
  locale: Locale;
  view: View;
  id?: string;
}) {
  const [draftTitle, setDraftTitle] = useState("");
  const [deleteFailed, setDeleteFailed] = useState<string | null>(null);
  const saved = useSavedPlaceIds();
  const collections = useCollections();
  const t = collectionCopy[locale];
  const base = `/${locale}/saved`;
  const index = `${base}?view=collections`;
  const open = (collectionId: string) =>
    `${index}&collection=${encodeURIComponent(collectionId)}`;
  const available = places.filter((place) => saved?.includes(place.id));
  const collection = collections?.find((entry) => entry.id === id);
  const tabs = (show: "places" | "collections" | "routes") => (
    <nav className="library-tabs" aria-label={labels[locale].saved}>
      <PressLink
        local
        className="library-pill"
        href={base}
        aria-current={show === "places" ? "page" : undefined}
      >
        {labels[locale].places}
      </PressLink>
      <PressLink
        local
        className="library-pill"
        href={index}
        aria-current={show === "collections" ? "page" : undefined}
      >
        {t.collections}
      </PressLink>
      <PressLink
        local
        className="library-pill"
        href={`${base}?view=routes`}
        aria-current={show === "routes" ? "page" : undefined}
      >
        {labels[locale].routes}
      </PressLink>
    </nav>
  );

  if (view === "routes")
    return (
      <CollectionScreen locale={locale} title={labels[locale].saved}>
        {tabs("routes")}
        <SavedRoutes locale={locale} />
      </CollectionScreen>
    );

  if (view === "places")
    return (
      <CollectionScreen locale={locale} title={labels[locale].saved}>
        {tabs("places")}
        <SavedPlaces locale={locale} />
      </CollectionScreen>
    );

  if (saved === undefined || collections === undefined)
    return (
      <CollectionScreen locale={locale} title={labels[locale].saved}>
        {tabs("collections")}
        <LoadingRows />
      </CollectionScreen>
    );

  if (!saved || !collections)
    return (
      <CollectionScreen locale={locale} title={labels[locale].saved}>
        {tabs("collections")}
        <LibraryState icon="alert" title={t.loadError} copy={t.loadHelp} />
        <PressButton
          className="primary-action"
          type="button"
          onAction={() => {
            retryCollectionRead();
            retrySavedPlaces();
          }}
        >
          {t.retry}
        </PressButton>
      </CollectionScreen>
    );

  if (view === "new" && available.length) {
    if (draftTitle)
      return (
        <CollectionScreen locale={locale} title={t.addSaved} back={index}>
          <AddPlaces
            locale={locale}
            candidates={available}
            fallbackHref={index}
            persist={(ids) => open(createCollection(draftTitle, ids))}
          />
        </CollectionScreen>
      );

    return (
      <CollectionScreen locale={locale} title={t.newCollection} back={index}>
        <NewCollection locale={locale} onContinue={setDraftTitle} />
      </CollectionScreen>
    );
  }

  if ((view === "collection" || view === "add") && collection) {
    const candidates = available.filter(
      (place) => !collection.placeIds.includes(place.id),
    );
    if (view === "add")
      return (
        <CollectionScreen
          locale={locale}
          title={t.addSaved}
          back={open(collection.id)}
        >
          <AddPlaces
            key={collection.id}
            locale={locale}
            candidates={candidates}
            fallbackHref={open(collection.id)}
            persist={(ids) => {
              updateCollection(collection.id, (current) => [
                ...new Set([...current.placeIds, ...ids]),
              ]);
              return open(collection.id);
            }}
          />
        </CollectionScreen>
      );
    return (
      <CollectionScreen locale={locale} title={collection.title} back={index}>
        <CollectionContents
          key={collection.id}
          locale={locale}
          collection={collection}
          hasCandidates={candidates.length > 0}
          addHref={`${open(collection.id)}&action=add`}
        />
      </CollectionScreen>
    );
  }

  function removeCollection(collectionId: string) {
    try {
      deleteCollection(collectionId);
      setDeleteFailed(null);
    } catch {
      setDeleteFailed(collectionId);
    }
  }

  return (
    <CollectionScreen locale={locale} title={labels[locale].saved}>
      {tabs("collections")}
      {collections.length > 0 && (
        <ul className="catalog-list">
          {collections.map((entry) => {
            const members = resolvePlaces(entry.placeIds);
            return (
              <li className="saved-row" key={entry.id}>
                <PressLink
                  local
                  className="collection-preview"
                  href={open(entry.id)}
                >
                  {members[0] ? (
                    <PlaceRowCopy
                      place={members[0]}
                      locale={locale}
                      title={entry.title}
                      facts={placeCount(locale, members.length)}
                    />
                  ) : (
                    <>
                      <span className="collection-cover">
                        <Art name="grid" width={24} height={24} />
                      </span>
                      <span className="place-row-copy">
                        {entry.title}
                        <small>{placeCount(locale, 0)}</small>
                      </span>
                    </>
                  )}
                </PressLink>
                <RemoveAction
                  label={`${t.deleteCollection}: ${entry.title}`}
                  onClick={() => removeCollection(entry.id)}
                />
              </li>
            );
          })}
        </ul>
      )}
      {deleteFailed && (
        <>
          <SaveError>{t.deleteError}</SaveError>
          <PressButton
            type="button"
            className="primary-action"
            onAction={() => removeCollection(deleteFailed)}
          >
            {t.retry}
          </PressButton>
        </>
      )}
      {!available.length && !collections.length ? (
        <>
          <LibraryEmpty title={t.saveFirst} copy={t.bookmarkFirst} />
          <BrowsePlaces locale={locale} />
        </>
      ) : (
        available.length > 0 && (
          <>
            {!collections.length && (
              <LibraryEmpty title={t.noCollections} copy={t.groupPlaces} />
            )}
            <PressLink
              local
              className="primary-action"
              href={`${base}?view=new`}
            >
              {t.newCollection}
            </PressLink>
          </>
        )
      )}
    </CollectionScreen>
  );
}

function NewCollection({
  locale,
  onContinue,
}: {
  locale: Locale;
  onContinue: (title: string) => void;
}) {
  const t = collectionCopy[locale];
  const [title, setTitle] = useState("");
  return (
    <form
      className="library-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (title.trim()) onContinue(title.trim());
      }}
    >
      <label className="collection-field">
        {t.name}
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={t.example}
        />
      </label>
      <PressButton
        className="primary-action"
        type="submit"
        disabled={!title.trim()}
      >
        {t.continue}
      </PressButton>
    </form>
  );
}

function AddPlaces({
  locale,
  candidates,
  fallbackHref,
  persist,
}: {
  locale: Locale;
  candidates: Place[];
  fallbackHref: string;
  persist: (ids: string[]) => string;
}) {
  const t = collectionCopy[locale];
  const [selected, setSelected] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [destination, setDestination] = useState<string | null>(null);
  const leaving = destination ?? (!candidates.length ? fallbackHref : null);
  useEffect(() => {
    if (leaving) {
      window.history.replaceState(null, "", leaving);
      window.scrollTo(0, 0);
    }
  }, [leaving]);
  const count = candidates.filter((place) =>
    selected.includes(place.id),
  ).length;
  const selection =
    locale === "en"
      ? `${placeCount(locale, count)} selected`
      : `Выбрано: ${placeCount(locale, count)}`;

  function save() {
    const chosen = candidates.filter((place) => selected.includes(place.id));
    if (!chosen.length) return;
    try {
      const latestSaved = readSavedPlaceIds();
      if (
        !latestSaved ||
        chosen.some((place) => !latestSaved.includes(place.id))
      )
        throw new Error("Saved places unavailable");
      setDestination(persist(chosen.map((place) => place.id)));
    } catch {
      setFailed(true);
    }
  }

  if (leaving) return <LoadingRows />;

  return (
    <>
      <p className="library-caption" aria-live="polite">
        {count ? selection : t.choose}
      </p>
      <ul className="catalog-list">
        {candidates.map((place) => {
          const checked = selected.includes(place.id);
          return (
            <li className="saved-row" key={place.id}>
              <div className="library-row-main">
                <PlaceRowCopy locale={locale} place={place} />
              </div>
              <PressButton
                className={
                  checked ? "round-action library-back" : "library-pill"
                }
                type="button"
                aria-pressed={checked}
                aria-label={`${t.add} ${place.title[locale]}`}
                onAction={() =>
                  setSelected((previous) =>
                    checked
                      ? previous.filter((id) => id !== place.id)
                      : [...previous, place.id],
                  )
                }
              >
                {checked ? (
                  <Art name="success" width={24} height={24} />
                ) : (
                  t.add
                )}
              </PressButton>
            </li>
          );
        })}
      </ul>
      {failed && <SaveError>{t.addError}</SaveError>}
      <PressButton
        type="button"
        className="primary-action"
        disabled={!count}
        onAction={save}
      >
        {failed
          ? t.retry
          : count
            ? `${t.add} ${placeCount(locale, count)}`
            : t.addPlaces}
      </PressButton>
    </>
  );
}

function resolvePlaces(ids: string[]) {
  return ids.flatMap((id) => {
    const place = places.find((entry) => entry.id === id);
    return place ? [place] : [];
  });
}

function CollectionContents({
  locale,
  collection,
  hasCandidates,
  addHref,
}: {
  locale: Locale;
  collection: Collection;
  hasCandidates: boolean;
  addHref: string;
}) {
  const t = collectionCopy[locale];
  const [draft, setDraft] = useState<string[] | null>(null);
  const [removeFailed, setRemoveFailed] = useState<string | null>(null);
  function removePlace(id: string) {
    try {
      updateCollection(collection.id, (latest) =>
        latest.placeIds.filter((placeId) => placeId !== id),
      );
      setDraft(
        (current) => current?.filter((placeId) => placeId !== id) ?? null,
      );
      setRemoveFailed(null);
    } catch {
      setRemoveFailed(id);
    }
  }
  const members = resolvePlaces(draft ?? collection.placeIds);
  function saveOrder(ids: string[], revision: number) {
    try {
      updateCollection(collection.id, (latest) => {
        const visible = new Set(
          resolvePlaces(latest.placeIds).map((place) => place.id),
        );
        if (
          latest.revision !== revision ||
          ids.length !== visible.size ||
          ids.some((id) => !visible.has(id))
        )
          throw new Error("Order changed");
        let index = 0;
        return latest.placeIds.map((id) =>
          visible.has(id) ? ids[index++] : id,
        );
      });
      setDraft(null);
    } catch {
      setDraft(ids);
    }
  }

  return (
    <>
      {members.length ? (
        <>
          {!draft && (
            <p className="library-caption">
              {placeCount(locale, members.length)}
              {members.length > 1 && ` · ${t.drag}`}
            </p>
          )}
          <OrderedPlaces
            members={members}
            locale={locale}
            revision={collection.revision}
            onDrop={saveOrder}
            collectionId={collection.id}
            onRemove={removePlace}
          />
        </>
      ) : (
        <LibraryEmpty title={t.noPlaces} copy={t.addFromSaved} />
      )}
      {removeFailed && (
        <>
          <SaveError>{t.removeError}</SaveError>
          <PressButton
            type="button"
            className="primary-action"
            onAction={() => removePlace(removeFailed)}
          >
            {t.retry}
          </PressButton>
        </>
      )}
      {draft ? (
        <>
          <SaveError>{t.orderError}</SaveError>
          <PressButton
            type="button"
            className="primary-action"
            onAction={() => saveOrder(draft, collection.revision)}
          >
            {t.retry}
          </PressButton>
        </>
      ) : hasCandidates ? (
        <PressLink local className="primary-action" href={addHref}>
          {t.addSaved}
        </PressLink>
      ) : (
        <>
          <p className="library-caption">{t.saveMore}</p>
          <BrowsePlaces locale={locale} />
        </>
      )}
    </>
  );
}
