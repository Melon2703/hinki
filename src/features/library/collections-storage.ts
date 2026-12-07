import { useSyncExternalStore } from "react";
import { createStorageSnapshot } from "./storage-snapshot";

export type Collection = {
  id: string;
  title: string;
  placeIds: string[];
  revision: number;
};

function isCollection(value: unknown): value is Collection {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Collection>;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    item.title.trim().length > 0 &&
    Array.isArray(item.placeIds) &&
    item.placeIds.every((id) => typeof id === "string") &&
    Number.isSafeInteger(item.revision) &&
    (item.revision ?? 0) > 0
  );
}

function decode(
  raw: string,
): ({ collections: Collection[] } & Record<string, unknown>) | null {
  try {
    const value = JSON.parse(raw);
    if (
      value?.version !== 1 ||
      !Array.isArray(value.collections) ||
      !value.collections.every(isCollection)
    )
      return null;
    return { ...value, collections: value.collections as Collection[] };
  } catch {
    return null;
  }
}

const store = createStorageSnapshot(
  "hinki.library.v1",
  '{"version":1,"collections":[]}',
  decode,
);

export function useCollections() {
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => undefined,
  );
  return snapshot && snapshot.collections;
}

export const retryCollectionRead = store.refresh;

function write(update: (current: Collection[]) => Collection[]) {
  const current = store.readLatest();
  if (!current) throw new Error("Collections unavailable");
  store.write(
    JSON.stringify({ ...current, collections: update(current.collections) }),
  );
}

export function createCollection(title: string, placeIds: string[]) {
  if (!title.trim() || !placeIds.length)
    throw new Error("Incomplete collection");
  const collection: Collection = {
    id: crypto.randomUUID(),
    title: title.trim(),
    placeIds: [...new Set(placeIds)],
    revision: 1,
  };
  write((current) => [...current, collection]);
  return collection.id;
}

function patchCollection(
  id: string,
  update: (
    collection: Collection,
  ) => Pick<Collection, "title"> | Pick<Collection, "placeIds">,
) {
  write((current) => {
    if (!current.some((collection) => collection.id === id))
      throw new Error("Collection missing");
    return current.map((collection) =>
      collection.id === id
        ? {
            ...collection,
            ...update(collection),
            revision: collection.revision + 1,
          }
        : collection,
    );
  });
}

export function updateCollection(
  id: string,
  update: (collection: Collection) => string[],
) {
  patchCollection(id, (collection) => ({ placeIds: update(collection) }));
}

export function renameCollection(id: string, title: string) {
  const name = title.trim();
  if (!name) throw new Error("Collection name required");
  patchCollection(id, () => ({ title: name }));
}

export function deleteCollection(id: string) {
  write((current) => current.filter((collection) => collection.id !== id));
}
