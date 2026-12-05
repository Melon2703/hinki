import { useSyncExternalStore } from "react";
import { places, routes } from "@/features/catalog/mock-catalog";

function createMarkStore(
  key: string,
  changed: string,
  catalogIds: ReadonlySet<string>,
) {
  const unavailable = "!";
  function read() {
    try {
      return localStorage.getItem(key) ?? "[]";
    } catch {
      return unavailable;
    }
  }

  function decode(raw: string | null) {
    if (raw === null || raw === unavailable) return null;
    try {
      const value: unknown = JSON.parse(raw);
      if (!Array.isArray(value) || !value.every((id) => typeof id === "string"))
        return null;
      return [...new Set<string>(value.filter((id) => catalogIds.has(id)))];
    } catch {
      return null;
    }
  }

  function subscribe(update: () => void) {
    window.addEventListener(changed, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(changed, update);
      window.removeEventListener("storage", update);
    };
  }

  function refresh() {
    window.dispatchEvent(new Event(changed));
  }

  function toggle(id: string, removeOnly = false) {
    const current = decode(read());
    if (!current || !catalogIds.has(id)) throw new Error("Mark unavailable");
    const values =
      removeOnly || current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id];
    localStorage.setItem(key, JSON.stringify(values));
    refresh();
  }

  return { read, decode, subscribe, refresh, toggle };
}

export const libraryMarks = {
  place: createMarkStore(
    "mimi:mock-bookmarks:v1",
    "mimi:bookmarks",
    new Set(places.map(({ id }) => id)),
  ),
  route: createMarkStore(
    "hinki.saved-routes.v1",
    "hinki:saved-routes",
    new Set(routes.map(({ id }) => id)),
  ),
  visited: createMarkStore(
    "hinki.visited-places.v1",
    "hinki:visited-places",
    new Set(places.map(({ id }) => id)),
  ),
};

export function useLibraryMarks(kind: keyof typeof libraryMarks) {
  const store = libraryMarks[kind];
  const raw = useSyncExternalStore(store.subscribe, store.read, () => null);
  return raw === null ? undefined : store.decode(raw);
}
