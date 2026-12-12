# 01 — Architecture and selected stack

Scope authority: product README, P01–P05, P09–P12; D417–D425 override conflicting historical scope. See [evidence and audit](evidence-audit.md) and [ADRs](adrs.md).

## Product contract

| Active requirement | Technical consequence | Acceptance |
|---|---|---|
| Free published authored routes, guest access | Public locale URLs, no entitlement or login | P1-01 |
| Closed expert place catalog, source attribution | Published-only records, stable references and ordered route stops | P1-02,12 |
| Personal collections and saved items | Owner-scoped private library, explicit mutations | P1-03,08,10 |
| Structured quiz matches places or complete existing route | Deterministic typed filter/rank; no novel itinerary | P1-04–07 |
| Result-first mobile UX, RU/EN | Shared cards and details, accessible controls, localized editorial content | P1-11 |
| Recovery and manual trip progress | Preserve existing state; implement explicit trip actions when slice reached | P1-09,14 |
| Minimum Effective Complexity, no runtime AI | One deployable application, no speculative dependencies | P1-13 |

Phase 1 product assumptions: single-day curated itineraries, Georgia first, RU initial pilot; EN UI/content for public release under editorial policy. Exact catalog, question wording, capacity, rights, design, consent and business operating model are not verified. No multi-day planner, generated itinerary, built-in map, bookings, social network, complex taxonomy, AI-related upsell or cross-channel integration.

## Selected stack (not a shopping list)

| Concern | Selection | Timing and rationale |
|---|---|---|
| Framework | Next.js 16.x App Router, React version supported by chosen patched Next release | Owner constraint; stable LTS line [S01]. RSC for read views, Client Components only for interactivity. |
| Runtime | Node.js 24 LTS | Supported by Vercel [S02–03]; same runtime in CI/local/cloud. |
| Language | TypeScript strict | Typed data, quiz and ownership commands. |
| Styling | Tailwind CSS 4, CSS custom properties, semantic HTML | Small shared UI; native CSS scroll snap/transition; no UI framework or motion dependency initially. |
| Icons | lucide-react, only imported icons | Small UI dependency; decorative icons hidden from assistive tech. |
| i18n | next-intl with `/ru` and `/en` locale routes | Locale routing, message formatting [S04]; editorial translations separate. |
| Data | Supabase PostgreSQL | SQL relations/transactions and managed auth/storage, not an AI store. |
| Data access | supabase-js, generated DB types; SQL migration and RPC only for atomic multi-row operations | No ORM, custom repository framework or GraphQL. |
| Guest data | Versioned browser localStorage for guest library; React state; sessionStorage for quiz draft | No account creation just for browsing/saving; explicit durability limits and import. |
| Accounts | Supabase Auth, @supabase/ssr; email OTP with verified email and approved SMTP | Slice 6; optional account/sync. No OAuth initially; add only if conversion evidence. |
| Validation | Zod plus DB checks/FKs | Shared TS schemas for content input, actions and quiz. |
| Images | Supabase Storage for approved public derivatives; next/image; private originals outside public bucket | Mock assets local; one object store when real content arrives. |
| Navigation | Ordinary Next Link; Google Maps URLs with approved coordinates | External per-place links, no API key [S12], no Routes/Places API. |
| State | React useState/useReducer and local feature context only | No Redux, Zustand, query client; server reads and mutation results. |
| API | Server Components, Server Actions; Route Handlers only for auth callback/export or explicit HTTP endpoint | No separate API server; authenticate every action [S05]. |
| Tests | Vitest, Testing Library where useful, Playwright, SQL integration via local Supabase | Conventional deterministic tests [S13–14]. |
| Tooling | pnpm, ESLint flat config, Prettier, tsc, Supabase CLI, GitHub Actions | Lockfile and CI; no monorepo orchestration. |
| Observability | Vercel runtime logs and health checks; lightweight first-party product events in Postgres before pilot | No specialist SaaS initially, no event bus. |
| Deployment | Vercel Node runtime, one region near Supabase, Preview/Production separation | No Edge runtime requirement, worker, cron service or queue. |

Next.js 16.x is verified as Active LTS, not a claim about the newest patch. Node 24 is a conservative supported LTS, not necessarily newest. Exact package versions, peer dependencies, license notices and advisories must be resolved and locked in Setup using official registries, frozen install, build and tests. No package was installed or compatibility benchmark run in this design. If Tailwind or next-intl causes verified incompatibility, use CSS modules or native locale dictionaries rather than adding complexity; do not change the fixed framework without owner review.

## Topology

```
Mobile browser
  public route/place pages | guest-local library | quiz form
        |
Next.js on Vercel (Node runtime)
  app routes / server components / authenticated actions
       |             |             |
  catalog queries  quiz module    library/account operations
       +-------------+-------------+
                 Supabase
      PostgreSQL + Auth + approved media storage
```

No runtime server persistence on Vercel filesystem. Keep modules feature-oriented rather than layered for their own sake: UI cannot authorize DB access; server data functions enforce published-only/owner rules; `matchQuiz` is a pure function over a validated catalog snapshot; guest storage only handles local library operations; logged-in writes use auth-bound client and SQL. No background network dependency in quiz. Do not expose draft/source-only fields in public DTOs.

## Rendering and caching

Use request-time public Server Components initially, with explicit uncached catalog queries and no auth cookies needed to read public data. Locale URLs render shareable HTML; private status (saved icon) is a small client island. Public and private response paths separate. Never cache auth-bearing response, account library, user state or Set-Cookie across users [S06]. Do not globally enable Cache Components or experimental flags to get caching by default. After a representative measured load test, enable explicit public-only caching/ISR with reviewed invalidation if beneficial; set a bounded freshness target (provisional 5 minutes), urgent unpublish via immediate purge or keep reads dynamic. Never use cached catalog for private write authorization or publish/unpublish checks. Preview indexing disabled. Public canonical metadata, localized alternates, Open Graph, sitemap from published content [S07]. RU/EN locales, stable slugs and IDs; local translations not mixed silently. Unpublished page returns 404; tombstone for owners of removed items, not public content leak.

The bundled fixture catalog prerenders stable locale entry screens and uses a
five-minute browser-only Next.js route cache for query-dependent fixture views.
This is the fixture exception to the default experimental flag policy above.
Server-side catalog and private cache policies still govern live integration.


## Alternatives and tradeoffs

- Static Git-only catalog plus local storage: faster for throwaway demo, but FK integrity, approved publication, cloud collections and editor updates become two data systems. Choose Postgres from slice 1 with small fixture seed; public read paths do not depend on login. Git holds fixtures/migrations and controlled editorial input, not a competing live catalog.
- Headless CMS (Sanity/Contentful) + database/auth: better editorial UI, introduces another vendor and synchronization. Reject now; revisit if actual editor workload or inability to publish safely justifies it. Supabase dashboard restricted to developers, not the expert's routine interface.
- Neon + Auth.js/Better Auth + separate object storage: valid relational option but more independent integration and operation. Supabase bundles current requirements; SQL migration/export preserves core data portability, Auth/Storage migration remains work.
- Browser-only library: adequate for slice 1, not cross-device recovery. Keep guest-local for immediate value, add optional cloud account in slice 6. Anonymous Supabase Auth is viable [S08] but creates server users and needs abuse protection and conflict migration; prefer local guest + explicit import for simple pilot.
- Fully client-rendered SPA: public HTML and direct link discoverability worse; RSC and native links suffice. Dedicated REST/GraphQL backend, Redis, microservices and dedicated search: not justified by current scope. Full catalog scan in ordinary server code is adequate until measured otherwise.
