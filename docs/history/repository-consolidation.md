# Repository consolidation record

Date: 2026-12-02. Source: supplied combined archive `hinki 2.zip`. Product baseline v0.4.0 and Technical Design v0.2.0 retained. Organization and navigation revised; no implementation, provider provisioning, dependency installation, application tests, Figma review, new market research or independent source verification performed. No new product decisions or technical ADR IDs assigned; no claim that technical compatibility is proven. This record describes the repository change, not a product revision.

## Changes and decisions

- Unified documentation under `docs/`; descriptive filenames and explicit authority map. Original P01–P15 and technical document numbers remain valid aliases in the map. Two root instruction sets consolidated into one; obsolete technical README integrated into root README and documentation map. Original archives remain separate source artifacts.
- Physically moved deferred Phase 2 sections to thematic documents; retained the complete former deferred Harness body. Kept short active P05 quiz-matching requirements as a separate file to preserve the original P05 reference and distinguish behavior from technical implementation. Vision and roadmap retain brief phase boundary and links, not an implementation mandate.
- Added derived domain glossary and clarified workflow/verification conventions; no new schema or dependencies. Updated stale Setup references and linked open questions to existing design dispositions and pending validation gates. Retained all 425 decision rows unchanged, all technical ADR text unchanged and historical source locators. Historical audits retain original dates, evidence and limitations.
- `decision-trace.tsv` was not supplied. Replaced its active navigation role with the existing individual register, thematic applicability index and technical evidence/ADR mappings; no fabricated per-ID trace or approval. The original technical audit still records that it reported generating the file.
- Removed macOS archive metadata; added `.gitignore` for current/future tooling. No empty application scaffolding, CI config, command scripts, Git metadata, secrets or implementation files. No additional agent-specific instruction files because no particular second client was requested.

## Source path map

| Original | Current |
|---|---|
| `product_docs/01-vision.md` | [product/vision.md](../product/vision.md) |
| `product_docs/02-product.md` | [product/specification.md](../product/specification.md); [deferred section](../deferred/phase-2/product.md) |
| `product_docs/03-ux.md` | [product/ux.md](../product/ux.md); [deferred section](../deferred/phase-2/ux.md) |
| `product_docs/04-knowledge.md` | [product/knowledge.md](../product/knowledge.md); [deferred section](../deferred/phase-2/knowledge.md) |
| `product_docs/05-harness.md` | [product/quiz-matching.md](../product/quiz-matching.md); [deferred section](../deferred/phase-2/harness.md) |
| `product_docs/06-evaluation.md` | [product/evaluation.md](../product/evaluation.md); [deferred section](../deferred/phase-2/evaluation.md) |
| `product_docs/07-analytics.md` | [product/analytics.md](../product/analytics.md); [deferred section](../deferred/phase-2/analytics.md) |
| `product_docs/08-research.md` | [product/research.md](../product/research.md); [deferred section](../deferred/phase-2/research.md) |
| `product_docs/09-roadmap.md` | [product/roadmap.md](../product/roadmap.md); [deferred section](../deferred/phase-2/roadmap.md) |
| `product_docs/10-open-questions.md` | [product/open-questions.md](../product/open-questions.md); [deferred section](../deferred/phase-2/open-questions.md) |
| `product_docs/11-decision-index.md` | [decisions/product-index.md](../decisions/product-index.md) |
| `product_docs/12-audit.md` | [history/consolidation-audit.md](../history/consolidation-audit.md) |
| `product_docs/13-route-source.md` | [history/route-source.md](../history/route-source.md) |
| `product_docs/14-decision-register.md` | [decisions/product-register.md](../decisions/product-register.md) |
| `product_docs/15-source-locators.md` | [history/source-locators.md](../history/source-locators.md) |
| `tech_docs/01-architecture.md` | [technical/architecture.md](../technical/architecture.md) |
| `tech_docs/02-content-data.md` | [technical/content-data.md](../technical/content-data.md) |
| `tech_docs/03-product-quiz.md` | [technical/product-quiz.md](../technical/product-quiz.md) |
| `tech_docs/04-operations.md` | [technical/operations.md](../technical/operations.md) |
| `tech_docs/05-quality-delivery.md` | [technical/quality-delivery.md](../technical/quality-delivery.md) |
| `tech_docs/06-adrs.md` | [technical/adrs.md](../technical/adrs.md) |
| `tech_docs/07-evidence-audit.md` | [technical/evidence-audit.md](../technical/evidence-audit.md) |
| `tech_docs/README.md` | [Root README](../../README.md) and [documentation map](../README.md) |
| `README.md`, `AGENTS.md` | [Root README](../../README.md), [agent instructions](../../AGENTS.md) |

## Verification

Mechanical checks: decision IDs D001–D425 are contiguous and all source register rows are preserved exactly; T-01–T-10 document preserved exactly (apart from terminal whitespace normalization); all nine moved Phase 2 section bodies preserved except relocated links and terminal whitespace. Internal relative Markdown links checked against the new filesystem, including explicit heading anchors. Archive content and integrity checked after packaging. No functional application tests exist yet. Exact package versions, environment setup, content rights, real catalog readiness and user validation remain pending.
