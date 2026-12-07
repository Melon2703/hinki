/* global clients */
const prefix = "mimi-pwa-";
const version = "1";
const documents = prefix + version + "-documents";
const assets = prefix + version + "-assets";
const launchLocale = "/pwa/launch-locale";
const catalog = /^\/(en|ru)(?:\/(?:saved|places|routes))?$/;
const assetLimit = 256;
const pendingDocuments = new Map();
let cacheWrites = Promise.resolve();
const immutable = /^\/_next\/static\/(?:chunks|media)\//;

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter(
                (key) =>
                  key.startsWith(prefix) && key !== documents && key !== assets,
              )
              .map((key) => caches.delete(key)),
          ),
        ),
      writeCache(async () =>
        makeAssetRoom(await caches.open(assets), []),
      ).catch(() => {}),
      clients.claim(),
    ]),
  );
});

function documentKey(url) {
  if (!catalog.test(url.pathname)) return null;
  if (url.pathname.endsWith("/saved")) return url.origin + url.pathname;
  return url.search ? null : url.origin + url.pathname;
}

function cacheable(response, type) {
  return (
    response.status === 200 &&
    response.type === "basic" &&
    !response.redirected &&
    response.headers.get("content-type")?.startsWith(type) &&
    !/\b(?:private|no-store)\b/i.test(
      response.headers.get("cache-control") ?? "",
    )
  );
}

function writeCache(write) {
  const result = cacheWrites.then(write);
  cacheWrites = result.catch(() => {});
  return result;
}

async function makeAssetRoom(cache, entries, required = []) {
  const keys = await cache.keys();
  const incoming = await Promise.all(entries.map(([key]) => cache.match(key)));
  const excess =
    keys.length + incoming.filter((entry) => !entry).length - assetLimit;
  if (excess <= 0) return true;

  // Keep all entry URLs needed by retained documents and the pending replacement.
  const keep = new Set([
    ...required,
    ...entries.map(([key]) => (typeof key === "string" ? key : key.url)),
  ]);
  const snapshots = await caches.open(documents);
  for (const key of await snapshots.keys()) {
    if (!catalog.test(new URL(key.url).pathname)) continue;
    const snapshot = await snapshots.match(key);
    if (snapshot) {
      for (const url of dependencies(await snapshot.text())) keep.add(url);
    }
  }
  const evictable = keys.filter(({ url }) => !keep.has(url));
  if (evictable.length < excess) return false;
  for (const key of evictable.slice(0, excess)) await cache.delete(key);
  return true;
}

async function storeAssets(cache, entries, required) {
  if (!(await makeAssetRoom(cache, entries, required))) return false;
  for (const [key, response] of entries) await cache.put(key, response);
  return true;
}

function dependencies(html) {
  return [
    ...new Set(
      Array.from(
        html.matchAll(
          /(?:src|href)="(\/_next\/static\/chunks\/[^"]+\.(?:js|css)(?:\?[^"]*)?)"/g,
        ),
        ([, url]) =>
          new URL(url.replaceAll("&amp;", "&"), self.location.origin).href,
      ),
    ),
  ];
}

async function rememberDocument(key, response, prepareArtwork = false) {
  if (!cacheable(response, "text/html")) return;
  const html = await response.clone().text();
  const urls = dependencies(html);
  if (urls.length === 0) return;

  // Stage the replacement without evicting any part of the current snapshot.
  const cache = await caches.open(assets);
  const missing = await Promise.all(
    urls.map(async (url) => {
      if (await cache.match(url)) return null;
      const asset = await fetch(url);
      const css = new URL(url).pathname.endsWith(".css");
      const type = asset.headers.get("content-type") ?? "";
      if (
        !cacheStatic(asset) ||
        !(css
          ? type.startsWith("text/css")
          : /^(?:text|application)\/javascript\b/i.test(type))
      )
        throw new Error("Offline entry asset unavailable");
      return [url, asset];
    }),
  );

  const published = await writeCache(async () => {
    if (!(await storeAssets(cache, missing.filter(Boolean), urls)))
      return false;
    // An asset previously found in the cache could have been evicted during staging.
    if (
      !(await Promise.all(urls.map((url) => cache.match(url)))).every(Boolean)
    )
      return false;
    await (await caches.open(documents)).put(key, response);
    return true;
  });
  if (published && prepareArtwork) {
    const artwork = new Set(
      Array.from(
        html.matchAll(/src="(\/mimi\/[\w-]+\.svg)"/g),
        ([, url]) => new URL(url, self.location.origin).href,
      ),
    );
    await Promise.allSettled(
      [...artwork].map(async (url) => {
        if (await cache.match(url)) return;
        const image = await fetch(url);
        if (cacheable(image, "image/"))
          await writeCache(() => storeAssets(cache, [[url, image]]));
      }),
    );
  }
}

function queueDocument(key, refresh, joinPending = false) {
  const pending = pendingDocuments.get(key);
  if (pending && joinPending) return pending;
  const next = (pending ?? Promise.resolve()).then(refresh).catch(() => {});
  pendingDocuments.set(key, next);
  return next.finally(() => {
    if (pendingDocuments.get(key) === next) pendingDocuments.delete(key);
  });
}

async function refreshDocument(key, warmOnly = false) {
  const cache = await caches.open(documents);
  if (warmOnly && (await cache.match(key))) return;

  return queueDocument(
    key,
    async () => {
      const previous = await cache.match(key);
      const headers = { Accept: "text/html" };
      const etag = previous?.headers.get("etag");
      if (etag) headers["If-None-Match"] = etag;
      const response = await fetch(key, {
        headers,
        cache: etag ? "no-store" : "no-cache",
      });
      if (response.status === 304 && previous) {
        // Normally a no-op. Repair an older snapshot if its entries went missing.
        const cache = await caches.open(assets);
        const urls = dependencies(await previous.clone().text());
        if (
          (await Promise.all(urls.map((url) => cache.match(url)))).every(
            Boolean,
          )
        )
          return;
        await rememberDocument(key, previous, true);
      } else {
        await rememberDocument(key, response, true);
      }
    },
    true,
  );
}

self.addEventListener("message", (event) => {
  const { type, pathname, standalone } = event.data ?? {};
  if (type !== "prepare" || !/^\/(en|ru)(?:\/|$)/.test(pathname)) return;
  event.waitUntil(
    (async () => {
      const locale = pathname.split("/")[1];
      const cache = await caches.open(documents);
      await cache.put(launchLocale, new Response(locale));
      if (!standalone) return;

      // Standalone visits can come through the Next router, which only requests Flight.
      const paths = new Set([`/${locale}`, `/${locale}/saved`, pathname]);
      await Promise.all(
        [...paths].map(async (path) => {
          const key = documentKey(new URL(path, self.location.origin));
          if (key) await refreshDocument(key, path !== pathname);
        }),
      );
    })().catch(() => {}),
  );
});

function offlinePage(locale) {
  const en = locale === "en";
  return new Response(
    `<!doctype html><html lang="${locale}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${en ? "Offline" : "Нет подключения"} · mimi</title><style>body{font:1rem/1.5 system-ui,sans-serif;margin:2rem;color:#111}a{color:#315da9;display:inline-block;padding:.65rem 0;margin-right:1rem}</style><main><h1>${en ? "This page is unavailable offline" : "Эта страница недоступна без интернета"}</h1><p>${en ? "Reconnect and try again, or open a page available offline." : "Подключитесь к интернету и попробуйте снова или откройте доступную офлайн страницу."}</p><a href="">${en ? "Try again" : "Повторить"}</a><a href="/${locale}">${en ? "Home" : "Главная"}</a><a href="/${locale}/saved">${en ? "Saved" : "Сохранённое"}</a></main></html>`,
    {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );
}

async function offlineNavigation(url, key) {
  const cache = await caches.open(documents);
  const preference = await cache.match(launchLocale);
  const locale =
    url.pathname.match(/^\/(en|ru)(?:\/|$)/)?.[1] ??
    ((await preference?.text()) === "en" ? "en" : "ru");
  if (url.pathname === "/")
    return Response.redirect(new URL(`/${locale}`, url), 302);
  const snapshot = key && (await cache.match(key));
  if (snapshot) {
    const entries = await caches.open(assets);
    const urls = dependencies(await snapshot.clone().text());
    if (
      urls.length &&
      (await Promise.all(urls.map((asset) => entries.match(asset)))).every(
        Boolean,
      )
    )
      return snapshot;
  }
  return offlinePage(locale);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const { pathname } = url;

  if (
    request.mode === "navigate" &&
    (pathname === "/" || /^\/(en|ru)(?:\/|$)/.test(pathname))
  ) {
    const key = documentKey(url);
    const network = fetch(request);
    if (key && !url.search) {
      const copy = network.then((response) => response.clone());
      event.waitUntil(
        queueDocument(key, async () => rememberDocument(key, await copy)),
      );
      // The queued callback may run after a failed network request has rejected.
      void copy.catch(() => {});
    } else if (key) {
      event.waitUntil(network.then(() => refreshDocument(key)).catch(() => {}));
    }
    event.respondWith(
      network.catch(() =>
        offlineNavigation(url, key).catch(() =>
          offlinePage(pathname.startsWith("/en") ? "en" : "ru"),
        ),
      ),
    );
    return;
  }

  const buildAsset = immutable.test(pathname);
  const artwork =
    request.destination === "image" && /^\/mimi\/[\w-]+\.svg$/.test(pathname);
  const photo =
    request.destination === "image" &&
    pathname === "/_next/image" &&
    /^\/_next\/static\/media\/[\w.-]+\.webp$/.test(
      url.searchParams.get("url") ?? "",
    );
  if (!buildAsset && !artwork && !photo) return;

  const response = (async () => {
    const cache = await caches.open(assets).catch(() => null);
    const match = () => cache?.match(request).catch(() => undefined);
    // Next's build files and the optimized variants of content-hashed photos
    // have immutable identities. Art in public/mimi can change at the same URL.
    if (buildAsset || photo) {
      const cached = await match();
      if (cached) return { response: cached };
    }
    try {
      const live = await fetch(request);
      const allowed = buildAsset
        ? cacheStatic(live)
        : cacheable(live, "image/");
      return {
        response: live,
        saved: cache && allowed ? live.clone() : null,
        cache,
      };
    } catch {
      return { response: (await match()) ?? Response.error() };
    }
  })();
  event.waitUntil(
    response
      .then(({ saved, cache }) => {
        if (saved)
          return writeCache(() => storeAssets(cache, [[request, saved]]));
      })
      .catch(() => {}),
  );
  event.respondWith(response.then((result) => result.response));
});

function cacheStatic(response) {
  return (
    response.status === 200 &&
    response.type === "basic" &&
    !response.redirected &&
    response.headers.get("cache-control")?.includes("immutable")
  );
}
