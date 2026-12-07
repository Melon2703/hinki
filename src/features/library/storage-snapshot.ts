export function createStorageSnapshot<Value>(
  key: string,
  empty: string,
  decode: (raw: string) => Value | null,
) {
  const listeners = new Set<() => void>();
  let raw: string | null | undefined;
  let snapshot: Value | null = null;
  let needsRead = true;

  function read() {
    try {
      return window.localStorage.getItem(key) ?? empty;
    } catch {
      return null;
    }
  }

  function decodeValue(value: string | null) {
    return value === null ? null : decode(value);
  }

  function publish(value: string | null) {
    needsRead = false;
    if (raw === value) return;
    raw = value;
    const next = decodeValue(value);
    if (Object.is(snapshot, next)) return;
    snapshot = next;
    for (const listener of listeners) listener();
  }

  function refresh() {
    publish(read());
  }

  function onStorage(event: StorageEvent) {
    if (
      (event.key === key || event.key === null) &&
      event.storageArea === window.localStorage
    ) {
      refresh();
    }
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1) {
      window.addEventListener("storage", onStorage);
      // Storage may have changed between rendering and subscribing.
      refresh();
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) {
        window.removeEventListener("storage", onStorage);
        needsRead = true;
      }
    };
  }

  return {
    subscribe,
    getSnapshot() {
      if (needsRead) refresh();
      return snapshot;
    },
    refresh,
    readLatest() {
      // Mutations and revision checks must see writes from other tabs even
      // before their storage events reach this tab.
      const value = read();
      return value === raw ? snapshot : decodeValue(value);
    },
    write(value: string) {
      window.localStorage.setItem(key, value);
      publish(value);
    },
  };
}
