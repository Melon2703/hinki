# Hinki

Georgia-first travel discovery grounded in Olya's approved local expertise. Phase 1 is a standalone free mobile-first web product: browse published authored routes and places, save items, organize personal collections, and use a deterministic quiz to match a set of places or an existing complete authored route. The basic curated route collection stays free permanently. The [product vision](docs/product/vision.md) sets out Phase 2, Digital Local Guide, and the deferred Phase 3, Autonomous Digital Travel Agency.

## Current state

| Area | Status |
|---|---|
| Product specification | v0.4.0 EN (behavior unchanged by repository reorganization) |
| Technical design | v0.2.0. The local catalog schema and guest flow have been verified |
| Repository documentation | Consolidation 1.0 · 2026-12-02 |
| Application | Browse & Save, guest collections and Quiz Matching run locally with fictional content |
| Active phase | Phase 1 — Free Travel Discovery |
| Next planned slice | Product Integration, with quiz relevance and usability validation still open |

## Binding scope

**Do not build or scaffold runtime AI in Phase 1.** No LLMs, model SDKs/keys, prompts, agent UI, Harness, embeddings/RAG, AI evals, AI billing, entitlements, model experiments or related future infrastructure. AI coding agents may be used for software development. Keep the approved catalog and quiz useful without AI; no speculative abstractions.

## Architecture

One Next.js 16.x App Router application on Vercel (Node.js 24 LTS), strict TypeScript, pnpm, Tailwind CSS 4, next-intl, Supabase PostgreSQL/Auth/Storage, typed SQL migrations and supabase-js, Zod, React state, Vitest and Playwright. Guest saves local first; cloud account/import in slice 6; deterministic quiz in slice 3. The lockfile covers dependencies used by the current app. See [selected stack](docs/technical/architecture.md), [ADRs](docs/technical/adrs.md) and [delivery plan](docs/technical/quality-delivery.md).

## Local development

Use Node.js 24.3.0, pnpm 11.20.0, Supabase CLI 3.5.0, and a running Docker engine.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [Russian](http://localhost:3000/ru) or [English](http://localhost:3000/en). Browse & Save runs independently of the database with 10 fictional places and two routes. Bookmarks stay in the current browser. Open the Quiz tab to try the same fictional catalog through place and route matching. The local SQL seed mirrors the catalog for database tests.

```sh
pnpm check
pnpm test:unit
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

For database work, create the loopback-bound Docker network once and start local Postgres:

```sh
docker network create --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 supabase_network_hinki
DO_NOT_TRACK=1 supabase db start --network-id supabase_network_hinki
DO_NOT_TRACK=1 supabase test db
```

The database uses host port 55322 to avoid the default Supabase port. On an existing local database, `DO_NOT_TRACK=1 supabase db reset` recreates it from the checked-in migrations and synthetic seed, discarding local changes. Run `DO_NOT_TRACK=1 supabase stop` when finished.

## Documentation and workflow

- [Documentation map](docs/README.md): stable P01–P15 and technical file IDs, task-specific reading paths and precedence.
- [Agent instructions](AGENTS.md): canonical rules for coding agents.
- [Development workflow](workflow/README.md): Development Agent System routing and verification.
- [Product specification](docs/product/specification.md), [roadmap](docs/product/roadmap.md), [domain language](docs/domain.md).
- [Product decision register](docs/decisions/product-register.md) and [applicability index](docs/decisions/product-index.md).
- [Deferred Phase 2](docs/deferred/phase-2/README.md): retained planning, inactive.

The product defines behavior, technical design defines implementation, and historical decisions provide rationale. The [applicability index](docs/decisions/product-index.md) explains which decisions govern Phase 1 and future strategy. Use small vertical slices, relevant docs only, and executable verification. English project artifacts (D416); preserve original expert sources and RU/EN product content.

## Next action

See the [Browse & Save work record](docs/work/browse-and-save.md) for the verified local flow, current designs, and remaining release work. Guest collection creation, membership, and ordering are implemented locally. [Quiz Matching](docs/technical/quality-delivery.md) runs on fixtures. Product Integration is next in the delivery plan. Optional sign-in and guest library import are planned for the final pre-release slice. Published catalog integration remains open.
