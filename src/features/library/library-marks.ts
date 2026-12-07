import { useSyncExternalStore } from "react";
import { places, routes } from "@/features/catalog/mock-catalog";
import { createStorageSnapshot } from "./storage-snapshot";

function createMarkStore(key: string, catalogIds: ReadonlySet<string>) {
  const store = createStorageSnapshot(key, "[]", (raw) => {
    try {
      const value: unknown = JSON.parse(raw);
      if (!Array.isArray(value) || !value.every((id) => typeof id === "string"))
        return null;
      return [...new Set<string>(value.filter((id) => catalogIds.has(id)))];
    } catch {
      return null;
    }
  });

  function toggle(id: string, removeOnly = false) {
    const current = store.readLatest();
    if (!current || !catalogIds.has(id)) throw new Error("Mark unavailable");
    const values =
      removeOnly || current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id];
    store.write(JSON.stringify(values));
  }

  return { ...store, toggle };
}

export const libraryMarks = {
  place: createMarkStore(
    "mimi:mock-bookmarks:v1",
    new Set(places.map(({ id }) => id)),
  ),
  route: createMarkStore(
    "hinki.saved-routes.v1",
    new Set(routes.map(({ id }) => id)),
  ),
  visited: createMarkStore(
    "hinki.visited-places.v1",
    new Set(places.map(({ id }) => id)),
  ),
};

export function useLibraryMarks(kind: keyof typeof libraryMarks) {
  const store = libraryMarks[kind];
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => undefined,
  );
}

export function useLibraryMark(kind: keyof typeof libraryMarks, id: string) {
  const store = libraryMarks[kind];
  return useSyncExternalStore(
    store.subscribe,
    () => store.getSnapshot()?.includes(id) ?? false,
    () => undefined,
  );
}
