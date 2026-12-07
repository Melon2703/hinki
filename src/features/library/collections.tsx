"use client";

import { PressLink, PressButton } from "@/components/press-feedback";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { LoadingRows } from "@/components/loading-rows";
import { useEffect, useState, type ReactNode } from "react";
import {
  labels,
  places,
  type Locale,
  type Place,
} from "@/features/catalog/mock-catalog";
import { PlaceStops } from "@/features/catalog/place-stops";
import { Art, Heading } from "@/features/catalog/presentation";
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
  renameCollection,
  retryCollectionRead,
  updateCollection,
  useCollections,
  type Collection,
} from "./collections-storage";
import { PlaceRowCopy } from "./place-row-copy";
import { LibraryEmpty } from "./library-empty";
import { RemoveAction } from "./remove-action";
import { SavedRoutes } from "./saved-routes";
import { useLibraryMarks } from "./library-marks";
import { VisitCompletion } from "./visit-completion";
import { LibraryTabs } from "./library-tabs";

const OrderedPlaces = dynamic(
  () =>
    import("./ordered-places")
      .then((module) => module.OrderedPlaces)
      .catch((error: unknown) => {
        if (typeof navigator === "undefined" || navigator.onLine) throw error;
        return function ReorderUnavailable({ locale }: { locale: Locale }) {
          return (
            <p className="library-caption" role="status">
              {locale === "en"
                ? "Reconnect and reopen Saved to edit the place order."
                : "Подключитесь к интернету и снова откройте сохранённое, чтобы изменить порядок мест."}
            </p>
          );
        };
      }),
  { loading: () => <LoadingRows /> },
);

type View =
  "routes" | "places" | "collections" | "new" | "collection" | "edit" | "add";

type RenameDraft = { title: string; error?: string };

function CollectionScreen({
  title,
  children,
  back,
  locale,
}: {
  title?: string;
  children: ReactNode;
  back?: string;
  locale: Locale;
}) {
  return (
    <>
      {back ? (
        <header className="library-top">
          <PressLink
            local
            className="round-action library-back"
            href={back}
            aria-label={collectionCopy[locale].back}
          >
            <Art name="back" width={24} height={24} />
          </PressLink>
        </header>
      ) : (
        <Heading title={title} />
      )}
      <div className="library-content">
        {back && title && <h1>{title}</h1>}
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
  const [renameDrafts, setRenameDrafts] = useState(
    new Map<string, RenameDraft>(),
  );
  const query = useSearchParams();
  const id = query.get("collection") ?? undefined;
  const section = query.get("view");
  const action = query.get("action");
  const view = id
    ? action === "add" || action === "edit"
      ? action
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
      renameDraft={id ? renameDrafts.get(id) : undefined}
      onRenameDraft={(id, draft) => {
        setRenameDrafts((current) => {
          const next = new Map(current);
          if (draft) next.set(id, draft);
          else next.delete(id);
          return next;
        });
      }}
      grid={query.get("layout") === "grid"}
      stop={Number(query.get("stop"))}
    />
  );
}

function PersonalLibrary({
  locale,
  view,
  id,
  renameDraft,
  onRenameDraft,
  grid,
  stop,
}: {
  locale: Locale;
  view: View;
  id?: string;
  renameDraft?: RenameDraft;
  onRenameDraft: (id: string, draft?: RenameDraft) => void;
  grid: boolean;
  stop: number;
}) {
  const [draftTitle, setDraftTitle] = useState("");
  const [deleteFailed, setDeleteFailed] = useState<string | null>(null);
  const saved = useSavedPlaceIds();
  const collections = useCollections();
  const visited = new Set(useLibraryMarks("visited") ?? []);
  const t = collectionCopy[locale];
  const base = `/${locale}/saved`;
  const index = `${base}?view=collections`;
  const open = (collectionId: string) =>
    `${index}&collection=${encodeURIComponent(collectionId)}`;
  const edit = (collectionId: string) => `${open(collectionId)}&action=edit`;
  const available = places.filter((place) => saved?.includes(place.id));
  const collection = collections?.find((entry) => entry.id === id);
  if (view === "routes")
    return (
      <CollectionScreen locale={locale} title={labels[locale].saved}>
        <LibraryTabs locale={locale} show="routes" />
        <SavedRoutes locale={locale} />
      </CollectionScreen>
    );

  if (view === "places")
    return (
      <CollectionScreen locale={locale} title={labels[locale].saved}>
        <LibraryTabs locale={locale} show="places" />
        <SavedPlaces locale={locale} />
      </CollectionScreen>
    );

  if (saved === undefined || collections === undefined)
    return (
      <CollectionScreen locale={locale} title={labels[locale].saved}>
        <LibraryTabs locale={locale} show="collections" />
        <LoadingRows />
      </CollectionScreen>
    );

  if (!saved || !collections)
    return (
      <CollectionScreen locale={locale} title={labels[locale].saved}>
        <LibraryTabs locale={locale} show="collections" />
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
            persist={(ids) => edit(createCollection(draftTitle, ids))}
          />
        </CollectionScreen>
      );

    return (
      <CollectionScreen locale={locale} title={t.newCollection} back={index}>
        <NewCollection locale={locale} onContinue={setDraftTitle} />
      </CollectionScreen>
    );
  }

  if (view === "collection" && collection) {
    const members = resolvePlaces(collection.placeIds);
    const count = placeCount(locale, members.length);
    const selected =
      Number.isInteger(stop) && stop >= 0 && stop < members.length ? stop : 0;
    return (
      <>
        <Heading
          variant="detail"
          title={collection.title}
          actionPosition="brand"
          actions={
            <PressLink
              local
              className="round-action"
              href={index}
              aria-label={t.back}
            >
              <Art name="back" width={20} height={20} />
            </PressLink>
          }
        />
        {members.length ? (
          <PlaceStops
            locale={locale}
            stops={members}
            grid={grid}
            selected={selected}
            summary={count}
            viewParam="layout"
            viewHref={(grid, index) =>
              `${open(collection.id)}&layout=${grid ? "grid" : "carousel"}&stop=${index}`
            }
            placeHref={(place, grid, index) =>
              `/${locale}/places/${place.id}?from=collection&collection=${encodeURIComponent(collection.id)}&layout=${grid ? "grid" : "carousel"}&stop=${index}`
            }
          />
        ) : (
          <>
            <p className="library-caption">{count}</p>
            <LibraryEmpty title={t.noPlaces} copy={t.addFromSaved} />
          </>
        )}
      </>
    );
  }

  if ((view === "edit" || view === "add") && collection) {
    const candidates = available.filter(
      (place) => !collection.placeIds.includes(place.id),
    );
    if (view === "add")
      return (
        <CollectionScreen
          locale={locale}
          title={t.addSaved}
          back={edit(collection.id)}
        >
          <AddPlaces
            key={collection.id}
            locale={locale}
            candidates={candidates}
            fallbackHref={edit(collection.id)}
            persist={(ids) => {
              updateCollection(collection.id, (current) => [
                ...new Set([...current.placeIds, ...ids]),
              ]);
              return edit(collection.id);
            }}
          />
        </CollectionScreen>
      );
    return (
      <CollectionScreen locale={locale} back={index}>
        <CollectionContents
          key={collection.id}
          locale={locale}
          collection={collection}
          titleEditor={
            <CollectionTitle
              collection={collection}
              locale={locale}
              draft={renameDraft}
              onDraft={(draft) => onRenameDraft(collection.id, draft)}
            />
          }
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
      <LibraryTabs locale={locale} show="collections" />
      {collections.length > 0 && (
        <ul className="catalog-list">
          {collections.map((entry) => {
            const members = resolvePlaces(entry.placeIds);
            return (
              <li className="saved-row collection-row" key={entry.id}>
                <PressLink
                  local
                  className="library-row-main"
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
                <div className="saved-mark-actions">
                  {entry.placeIds.length > 0 &&
                    entry.placeIds.every((id) => visited.has(id)) && (
                      <VisitCompletion locale={locale} />
                    )}
                  <PressLink
                    local
                    className="round-action library-icon-action"
                    href={edit(entry.id)}
                    aria-label={`${t.settings}: ${entry.title}`}
                  >
                    <Art name="quiz-filter" width={16} height={16} />
                  </PressLink>
                  <RemoveAction
                    label={`${t.deleteCollection}: ${entry.title}`}
                    onClick={() => removeCollection(entry.id)}
                  />
                </div>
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

function CollectionTitle({
  collection,
  locale,
  draft,
  onDraft,
}: {
  collection: Collection;
  locale: Locale;
  draft?: RenameDraft;
  onDraft: (draft?: RenameDraft) => void;
}) {
  const t = collectionCopy[locale];
  const error = draft?.error;

  function save() {
    if (!draft) return;
    const title = draft.title.trim();
    if (!title) {
      onDraft({ ...draft, error: t.nameRequired });
      return;
    }
    try {
      if (title !== collection.title) renameCollection(collection.id, title);
      onDraft();
    } catch {
      onDraft({ ...draft, error: t.nameError });
    }
  }

  return (
    <>
      <form
        className="collection-field collection-title"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) save();
        }}
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <input
          aria-label={t.name}
          aria-invalid={error === t.nameRequired || undefined}
          aria-describedby={error ? "collection-title-error" : undefined}
          aria-required="true"
          value={draft?.title ?? collection.title}
          onChange={(event) => onDraft({ title: event.currentTarget.value })}
        />
        <PressButton
          className="round-action library-icon-action"
          type="submit"
          aria-label={t.saveName}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M13.5 7a5.5 5.5 0 1 0-.9 4.2M13.5 3.5V7H10"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </PressButton>
      </form>
      {error && (
        <div id="collection-title-error">
          <SaveError>{error}</SaveError>
        </div>
      )}
    </>
  );
}

function CollectionContents({
  locale,
  collection,
  titleEditor,
  hasCandidates,
  addHref,
}: {
  locale: Locale;
  collection: Collection;
  titleEditor: ReactNode;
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
      {titleEditor}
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
