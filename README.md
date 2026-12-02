# Hinki

Georgia-first travel discovery grounded in Olya's approved local expertise. Phase 1 is a standalone free mobile-first web product: browse published authored routes and places, save items, organize personal collections, and use a deterministic quiz to match a set of places or an existing complete authored route. The basic curated route collection stays free permanently. Phase 2 is a separate paid AI extension, with selective complimentary validation access only.

## Current state

| Area | Status |
|---|---|
| Product specification | v0.4.0 EN (behavior unchanged by repository reorganization) |
| Technical design | v0.2.0 (selected stack; validation pending) |
| Repository documentation | Consolidation 1.0 · 2026-12-02 |
| Application / Git initialization | Git initialized; application Setup pending |
| Active phase | Phase 1 — Free Travel Discovery |
| Next stage | Project Setup, after explicit authorization; first slice Browse & Save |

## Binding scope

**Do not build or scaffold runtime AI in Phase 1.** No LLMs, model SDKs/keys, prompts, agent UI, Harness, embeddings/RAG, AI evals, AI billing, entitlements, model experiments or related future infrastructure. AI coding agents may be used for software development. Keep the approved catalog and quiz useful without AI; no speculative abstractions.

## Architecture

One Next.js 16.x App Router application on Vercel (Node.js 24 LTS), strict TypeScript, pnpm, Tailwind CSS 4, next-intl, Supabase PostgreSQL/Auth/Storage, typed SQL migrations and supabase-js, Zod, React state, Vitest and Playwright. Guest saves local first; cloud account/import in slice 2; deterministic quiz in slice 3. Exact versions and compatibility are not verified until Setup. See [selected stack](docs/technical/architecture.md), [ADRs](docs/technical/adrs.md) and [delivery plan](docs/technical/quality-delivery.md).

## Documentation and workflow

- [Documentation map](docs/README.md): stable P01–P15 and technical file IDs, task-specific reading paths and precedence.
- [Agent instructions](AGENTS.md): canonical rules for coding agents.
- [Development workflow](workflow/README.md): Development Agent System routing and verification.
- [Product specification](docs/product/specification.md), [roadmap](docs/product/roadmap.md), [domain language](docs/domain.md).
- [Product decision register](docs/decisions/product-register.md) and [applicability index](docs/decisions/product-index.md).
- [Deferred Phase 2](docs/deferred/phase-2/README.md): retained planning, inactive.

The product defines behavior, technical design defines implementation, and historical decisions provide rationale. D417–D425 override earlier conflicting scope; provisional decisions and validation gates remain unresolved until evidence. Use small vertical slices, relevant docs only, and executable verification. English project artifacts (D416); preserve original expert sources and RU/EN product content.

## Next action

After authorization, initialize a single application repository, select and lock supported exact package versions, verify local development and minimal CI, create the smallest required catalog schema and mock fixture path. Follow [first vertical slice](docs/technical/quality-delivery.md#first-vertical-slice-implementation-plan). Do not add future directories, dependencies, account infrastructure or AI scaffolding before the slice that needs them. No setup commands are advertised as working until they have been implemented and verified.
