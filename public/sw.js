/* global clients */
const prefix = "mimi-pwa-";
const version = "1";
const documents = prefix + version + "-documents";
const assets = prefix + version + "-assets";
const launchLocale = "/pwa/launch-locale";
const catalog = /^\/(en|ru)(?:\/(?:saved|places|routes))?$/;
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
      clients.claim(),
    ]),
  );
});

function documentKey(url) {
  if (!catalog.test(url.pathname)) return null;
  if (url.pathname.endsWith("/saved")) return url.origin + url.pathname;
  return url.search ? null : url.href;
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

async function remember(cache, key, response, limit) {
  await cache.put(key, response);
  const keys = await cache.keys();
  await Promise.all(
    keys
      .slice(0, Math.max(0, keys.length - limit))
      .map((old) => cache.delete(old)),
  );
}

function dependencies(html) {
  return [
    ...new Set(
      Array.from(
        html.matchAll(
          /(?:src|href)="(\/_next\/static\/chunks\/[^"]+\.(?:js|css)(?:\?[^"]*)?)"/g,
        ),
        ([, url]) => url.replaceAll("&amp;", "&"),
      ),
    ),
  ];
}

async function rememberDocument(key, response, prepareArtwork = false) {
  if (!cacheable(response, "text/html")) return;
  const html = await response.clone().text();
  const urls = dependencies(html);
  if (urls.length === 0) return;

  // Publish a snapshot only after its exact JS and CSS entry URLs are available.
  const cache = await caches.open(assets);
  await Promise.all(
    urls.map(async (url) => {
      if (await cache.match(url)) return;
      const asset = await fetch(url);
      if (
        !asset.ok ||
        asset.redirected ||
        !asset.headers.get("cache-control")?.includes("immutable")
      )
        throw new Error("Offline entry asset unavailable");
      await cache.put(url, asset);
    }),
  );
  await remember(await caches.open(documents), key, response, 40);
  if (prepareArtwork) {
    const artwork = new Set(
      Array.from(
        html.matchAll(/src="(\/mimi\/[\w-]+\.svg)"/g),
        ([, url]) => url,
      ),
    );
    await Promise.allSettled(
      [...artwork].map(async (url) => {
        if (await cache.match(url)) return;
        const image = await fetch(url);
        if (cacheable(image, "image/")) await remember(cache, url, image, 256);
      }),
    );
  }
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
          if (!key || (await cache.match(key))) return;
          await rememberDocument(
            key,
            await fetch(key, { headers: { Accept: "text/html" } }),
            true,
          );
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
        copy
          .then((response) => rememberDocument(key, response))
          .catch(() => {}),
      );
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
        if (saved) return remember(cache, request, saved, 256);
      })
      .catch(() => {}),
  );
  event.respondWith(response.then((result) => result.response));
});

function cacheStatic(response) {
  return (
    response.ok &&
    response.type === "basic" &&
    !response.redirected &&
    response.headers.get("cache-control")?.includes("immutable")
  );
}
