# 09 — Development Roadmap & Project Organization

References: D398–D429. Active roadmap supersedes the historical AI-first iteration sequence D399–D407. Phase 1 is a standalone free product, not a prerequisite to building an AI prototype in parallel.

## Phase 1 — Build now (no AI)

| Slice | Scope | Outcome |
|---|---|---|
| 0. Project Setup | Technical Design v0.2.0 prepared; initialize and verify the selected stack, local environment and minimal checks after authorization | Reproducible non-AI baseline |
| 1. Browse and save | Small mock catalog; public route list/detail, place list/detail, shared cards; save/unsave a place | First working end-to-end slice |
| 2. Personal collections | Create/edit/remove collections; route saving and sharing where applicable; guest persistence | Organize actual travel plans |
| 3. Quiz matching | Minimal questions, programmatic place/route matching, result views, no-match and retry | Quiz → suitable places or complete existing route |
| 4. Product integration | Adaptive Home, navigation, relevant recents, non-AI Active Trip/manual progress, localization, feedback and recovery as justified | Coherent free service, no agent |
| 5. Real content and validation | Small approved real catalog, critical fact checks, manual content workflow, user testing and privacy | Validated guest experience |
| 6. Identity and guest import | Optional sign-in, account profile, cloud library sync and explicit guest library import | Account and guest library ready for release review |
| 7. Public free release | Final Phase 1 readiness review | Free public Phase 1 |

This is an editorial recommended sequence, not a fixed sprint plan. Technical agent may reorder or combine compatible slices to deliver value faster; quiz must be included in the Phase 1 target. Real content preparation and audience research may run alongside development. Establish core references, permissions, basic tests and error handling early. No mass ingestion or speculative platform.

### Hard scope boundary

Do not start AI implementation, AI technical experiments or preparatory infrastructure. Specifically exclude LLM/model integrations, prompts, agents, agent UI, Harness code, AI-specific context/action contracts, embeddings/RAG, AI Evals, AI translation/ingestion, paid AI billing/entitlements, AI usage metering and social agents. No dormant scaffold or feature-flagged AI code. Ordinary programmatic matching and standard web development are in scope; coding agents may be used to build the product. No dependency on completing Phase 2 research before Phase 1 launch.

### Phase 1 readiness (proposed)

First slice: small mock catalog, valid route/place references, guest browse and save, deterministic tests and recovery. Before public use: sufficient approved real content, both quiz result types, ownership and persistence validation, critical facts/uncertainty, privacy, content rights, localization/accessibility, feedback and operational readiness. Confirm exact release gates after real tests. Free basic authored routes remain free permanently.

## Future-phase research and validation

Conceptual research and planning can proceed while Phase 1 continues independently. The sequence below describes dependencies. Customer and commercial discovery, Knowledge Engineer preparation and evaluation design can overlap. Technical AI experiments require an explicit owner grant for a bounded Phase 2 validation scope. Production implementation requires a separate owner grant. Stage 0 records the strategy and grants neither scope.

| Workstream | Evidence or outcome |
|---|---|
| 1. Customer Intelligence & Commercial Discovery | Identify traveler needs, trip characteristics and practical problems before and during travel. Test evidence for willingness to pay. |
| 2. Knowledge Engineer v0 | Define a lightweight workflow to acquire, structure, review and preserve actual expert knowledge. Confirm access and rights before using source material. |
| 3. Evaluation v0 | Define quality criteria and realistic cases, reusing the [historical E01–E22 catalog](../deferred/phase-2/evaluation.md) where relevant. Include representative multi-day and in-trip tasks. |
| 4. Travel Intelligence & AI Execution Experiments | With explicit authorization and suitable knowledge and evaluation inputs, compare approaches to personalization, planning and assistance. Measure outcome quality, reliability, latency and cost. |
| 5. Commercial Product, Pricing & Infrastructure | Validate the paid offers, service boundaries, pricing, actual workloads and unit economics. Identify infrastructure justified by the evidence. |
| 6. Phase 2 Product & Technical Design | Convert validated findings into product requirements and technical decisions. Choose the first useful scope and its acceptance criteria. |
| 7. Phase 2 Development | Deliver explicitly authorized and independently verifiable vertical slices. |
| 8. Phase 3 Discovery | Once Phase 2 provides sufficient evidence of value, trust and demand for service execution, investigate agency opportunities. This workstream is deferred. |

## AI-native development organization

Modular versioned docs; short global instructions and local guidance when needed. Sources of truth: vision/requirements, UX, architecture, schemas/code (implementation), tests/evals (verified properties), decision log (rationale), Figma (visual design). Update affected specs and tests when behavior changes; avoid duplicating requirements. English is the project language (D416); preserve original expert material and localized product content.

Repository consolidation selects one application repository with feature-oriented modules and a unified docs tree. See [technical delivery](../technical/quality-delivery.md). Create only directories with current implementation needs.

Autonomous technical selection (D418) remains delegated. The baseline stack and architecture are selected in Technical Design v0.2.0; do not reopen accepted choices without evidence. Verify exact versions and compatibility in Setup, document necessary changes, and ask the owner only for material unresolvable business constraints. No technical Grilling required.

The [historical Phase 2 roadmap](../deferred/phase-2/roadmap.md) preserves the earlier AI-first sequence for provenance. Use the sequence above for current strategic planning.
