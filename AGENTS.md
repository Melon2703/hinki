# Hinki — Agent instructions

## Scope

Phase 1 only: free published authored routes and places, saves, personal collections and deterministic quiz. Follow the authorized vertical slice; first Browse & Save. No runtime AI, LLM/model SDKs or keys, prompts, agent UI, Harness scaffolding, embeddings, AI evals, AI billing/entitlements, AI experiments or future AI infrastructure. AI coding tools for development are allowed. Phase 2 requires explicit owner authorization.

## Context and authority

Read [README](README.md) and use the [documentation map](docs/README.md) to load only task-relevant documents. [Product specification](docs/product/specification.md) defines behavior; [domain](docs/domain.md) defines shared terminology; [technical architecture](docs/technical/architecture.md), [ADRs](docs/technical/adrs.md) and [delivery plan](docs/technical/quality-delivery.md) govern implementation. Use [open questions](docs/product/open-questions.md) and technical evidence for remaining validation gates. D417–D425 override historical conflicts. Historical and deferred docs do not authorize implementation. Do not silently change product requirements. Technical choices are delegated: preserve accepted baseline, justify material changes and document ADRs; ask owner only about material unresolvable business/product constraints.

Development Agent System governs the development process within Hinki's product, architecture, and phase boundaries. For domain modeling, record terminology in [domain](docs/domain.md) and architecture decisions in [ADRs](docs/technical/adrs.md).

## Engineering

- For UI design, implementation, or review, follow [Figma–frontend synchronization](docs/technical/design-system.md#figmafrontend-synchronization). Use the Hinki Figma design system as the source of truth. Match approved Figma components and styles exactly, keep recurring patterns consistent across screens in Figma and the frontend, and notify the project owner as soon as any discrepancy is found.

- One Next.js App Router app on Vercel; TypeScript strict, Node 24, pnpm, Supabase typed access and SQL migrations. Consult version-matched framework documentation; preserve any managed Next.js agent-instruction block when generated. Use minimal dependencies and small, independently verifiable feature-oriented changes. No generic framework or unused directories.
- Published approved catalog only. Preserve stable IDs, source attribution, rights, authored content and ordered stops. Unknown is not verified. Keep mock content isolated and labelled; never publish unapproved content. User collections and progress never mutate catalog.
- Guest local saves first with durability limitations; cloud accounts and guest import in the final pre-release slice in the [delivery plan](docs/technical/quality-delivery.md#implementation-roadmap-no-schedule-promise). Preserve saves and drafts on failure. Authenticate and authorize every private mutation, enforce RLS/DB constraints and never share-cache private responses. No service secrets in browser.
- Quiz uses ordinary typed, reproducible matching over approved content; known hard constraints, honest no-match, no invented places or novel itinerary. Preserve original route and use rule-based explanations. Keep mobile UI result-first, accessible and simple; reuse shared cards/details.
- Minimize personal data/events; never log secrets or unnecessary raw input. Local/preview tests use isolated non-production data. No production deployment, destructive remote operation or provisioning without explicit authorization.

## Verification and change control

Work from an outcome and acceptance criteria. Add relevant regression tests (references, publication, ownership, saves, quiz, recovery, accessibility). Execute available relevant checks, including build/types/lint/tests as implemented; report commands and actual results, including failures or unavailable checks. Never claim unexecuted tests passed. Update affected docs and tests; use ADRs for material technical changes, not redundant specifications. Preserve source decision provenance. Actual commands will be documented during Setup, not invented now.

## Language

All project-facing artifacts in English (D416); preserve original expert sources and localized RU/EN product content.

<!-- development-agent-system:begin -->
## Development workflow

Open the [workflow router](workflow/README.md) from the repository root. It directs scoped reads, execution and handoff.
<!-- development-agent-system:end -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
