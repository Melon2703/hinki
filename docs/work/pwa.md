# Stage 07 — Install mimi

The accepted ordinary-web baseline is [mobile web acceptance](mobile-web-acceptance.md) at `6098d3a`. The install uses the existing mimi name, Figma flower artwork and white surface. It adds no install prompt. The root launch URL uses the app's English/Russian preference online and the last prepared locale offline.

## Installation and guest data

- **iPhone or iPad.** In Safari, use Share → Add to Home Screen. Leave Open as Web App enabled if offered. Launch from the new icon once while online. Safari and the Home Screen app have separate guest libraries and offline caches. Existing Safari saves, visits and collections stay in Safari. Saves made inside the app stay in that installed copy. [WebKit storage and cookie behavior](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/) · [Safari 26 installation](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- **Android Chrome.** Use Chrome's Install app or Add to Home screen menu when available. A Chrome WebAPK has access to the installing Chrome profile's same-origin site storage. Other profiles, browsers, domains and previews have separate data. Launch the installed app online before relying on offline use. [Chrome WebAPK behavior](https://web.dev/articles/webapks) · [Browser installation guidance](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)

Guest data remains in localStorage. Cache eviction, clearing website data and uninstalling can affect local availability. Stage 07 adds no cross-container import or synchronization.

## Offline coverage

| Offline action | Prerequisite |
| --- | --- |
| Launch Home, open Saved and browse Places or Routes lists | A public document and its exact JS/CSS entry files are cached for that locale. A standalone launch prepares Home and Saved in the background. Opening a list in standalone also prepares it. An ordinary browser visit does not start the worker. A browser window that shares registration with an installed app can also use the prepared documents. A Next.js link prefetch alone does not prepare a document. |
| Read or toggle guest saves and visits, read collections, create or rename a collection and add saved places | Saved is cached and the current storage container has the relevant guest data. |
| Reorder or remove collection members in Settings | Open collection Settings online once with the active worker to cache its lazy editing code. If the chunk is missing, the name and other available controls remain accessible and Settings explains how to recover the ordering controls. |
| View images offline | The worker prepares artwork referenced by the cached HTML. A catalog photo variant must previously have loaded with the worker active. A new size, device pixel ratio or lazy image can miss the cache. |
| Open place or route details, use Quiz or open external maps | Requires connectivity. An unavailable document shows a localized retry page and links to Home and Saved. |

If the browser reports the network is offline, navigations that usually use Next's client router open documents so the worker can use its cache. Local Saved actions keep their existing same-document history. First-visit offline access requires a previous online session in the same storage container. If connectivity fails while the browser still reports online, a full reload can use the document fallback. In-memory quiz and rename drafts follow the ordinary-web lifecycle.

## Cache, updates and rollback

The production-only native worker registers on a standalone launch at `/sw.js` with root scope, `Cache-Control: no-store` and `updateViaCache: none`. Online document and Flight requests retain the network and Next router path. The worker records full document responses. After a standalone client-side revisit, it revalidates the corresponding HTML in the background. Concurrent preparation for the same page shares the pending work. An ETag allows the server to return 304 without sending the HTML again. Home and Saved are also prepared when missing. A new application build can refresh these snapshots with the same worker script.

The cache holds up to eight public document snapshots, one per supported page and locale, plus the last launch locale. The shared asset cache holds up to 256 responses across network requests and background preparation. Before writing assets, cleanup removes older entries and protects the exact JS/CSS URLs referenced by retained snapshots. The worker publishes replacement HTML only once all its entry assets are available. If preparation fails or there is insufficient space to retain both sets of dependencies during replacement, the previous snapshot stays available. Offline navigation checks entry assets again before serving a snapshot.

The worker reuses exact immutable Next assets and bundled photo variants. Public artwork uses the network first. Saved queries reuse the public Saved shell without persisting personal query strings. Flight responses, speculative prefetch payloads, private or no-store documents, and mutations stay outside Cache Storage.

`public/sw.js` owns the `mimi-pwa-` cache prefix. Increment its version when changing cache compatibility. Updates use the browser's waiting lifecycle. An open tab or app window can retain the prior worker until every controlled window closes. After the interaction is finished, close those windows and reopen online. The worker does not reload existing clients. A new version removes obsolete mimi Cache Storage entries and leaves localStorage alone.

To retire the worker, serve a new script at the **same** `/sw.js` URL with no-store headers and remove client registration in that deployment. Use the following script as the replacement. It takes effect after controlled windows close. Keep it available so previously installed versions can receive it. A rollback to a deployment that predates the worker needs this replacement too.

```js
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("mimi-pwa-")) await caches.delete(key);
    }
    await self.registration.unregister();
  })());
});
```

For a local rollback, unregister the worker in DevTools and delete only its named Cache Storage entries. Use a separate origin or port for routine `next dev` to avoid reusing a production-test registration.

## Device acceptance

Use a stable HTTPS preview origin and synthetic data. Save two places, mark one visited and create and reorder a collection in the browser. Install, open online from the icon, and record which entries appear. On iOS, mark different entries in the two contexts and confirm both libraries survive independent relaunches. On Android, check an installed edit from the same Chrome profile and confirm sharing. Switch EN/RU, relaunch twice, go offline, open a warmed list and Saved, edit guest data, then open an unavailable detail. Reconnect and retry. Repeat with the same-origin next build while a quiz or collection edit is open. Close all controlled windows after completing the interaction and relaunch. Check the normal browser too.

Use portrait and short landscape windows and open the keyboard in Collection Settings. Check actual status chrome, safe areas, visible focus, navbar clearance, the fixed hero and schedule against the accepted mobile baseline. Record OS/browser versions and whether Chrome installed a WebAPK or created a shortcut.

Framework references reviewed for Next.js 16.5.0 and React 19.3.1. [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps) · [MDN PWA overview](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps) · [Service worker lifecycle](https://web.dev/learn/pwa/service-workers)

## Local verification on 2026-12-07

- `pnpm build`, `pnpm check`, 11 unit tests, the design-token check and `git diff --check` passed. Browser checks passed 28 end-to-end tests and four visual comparisons. The performance and interaction suite passed 62 checks with the same two native touch-cancel skips as the accepted baseline.
- Chromium 159 reported no manifest or installability errors in a fresh browser profile, before worker registration. Loopback responses served the manifest, the favicon and the worker with their expected content types. The worker response used `Cache-Control: no-store`.
- Simulated standalone in Pixel 7 Chromium and iPhone 13 WebKit passed the first online launch, EN/RU switching, online and offline relaunch, offline navigation artwork and a 560 × 320 viewport check. Same-profile Chromium windows shared guest changes. Separate WebKit test contexts kept independently persistent libraries. These tests model storage containers. Physical Safari and Android installation determine the platform's actual container behavior.
- In Chromium, cached Home, Places and Saved opened offline, unavailable Quiz showed the retry page and connectivity restored access. A save, visit, collection creation, rename and previously prepared keyboard reorder survived reload. Using two Next production builds behind one local HTTPS test origin, the replacement worker waited with Quiz open, removed old mimi caches on activation and reopened Saved online and offline with guest data intact and zero page errors.
- Across the four ordinary-browser profiles on loopback, Home transferred about 1.9–2.5 kB more cold and 1.0–1.7 kB more warm than the accepted run. The four journeys had zero application errors. Single-run warm LCP ranged from 12 to 184 ms, versus 20 to 184 ms in the baseline. These measurements do not represent the Vercel edge or mobile radio conditions.
- The physical Home Screen/WebAPK launch, actual platform storage transition, native chrome, safe areas, keyboard and hosted HTTPS behavior remain release gates. The desktop Chrome protocol exposed manifest validation but did not expose an app-install command in the tested browser.


## Cache reliability verification

Two Next production builds were served behind the same local HTTPS origin in isolated Chromium. Both served byte-identical worker scripts. Build B used distinct asset URLs and a visible Places heading. Blocking its new entry assets left build A usable offline. After restoring access, an online client-side revisit refreshed Places, and the next unchanged revisit received HTTP 304. A fresh offline launch showed build B and retained the guest save from build A. After 300 cache-pressure requests, the asset cache settled at 256 entries with every required entry asset present for all three retained documents. The run reported zero page errors. In a separate test with a changed worker script, the replacement waited with Quiz open and retained the snapshot after the client closed. A fresh ordinary browser tab made no worker request.

The existing build, lint, formatting, types, design-token check, 11 unit tests, 28 end-to-end tests, and four visual comparisons passed. The performance and interaction suite passed 62 checks with its two native touch-cancel skips. The focused end-to-end regression also passed with an assertion for conditional HTML revalidation on a client-side revisit.
