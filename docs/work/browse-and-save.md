# Browse & Save

**Stage:** Visual Direction review · **Depth:** Standard · **Status:** Mobile screen draft ready for owner review

The owner authorized intake in Codex Desktop on 2026-12-03, supplied the Figma frame, then authorized continuing with a component proposal for their review. The product workspace is the Hinki checkout at `6758c6dfb1d85a8744c86c8261d552577b285e2a`. The current assignment stops at the review handoff. The owner approves consequential product and visual decisions.

## Outcome and proposed boundary

A guest can browse route and place lists, open an authored route, follow its ordered stops to a place, and save or unsave that place. The saved list survives reload in the same browser. Exercise the flow in RU and EN using isolated, visibly synthetic fixtures.

Accept the slice when the route retains its stop order and attribution, every place link resolves, and draft details return 404. Exercise save, saved-list reload, unsave, and a storage failure that preserves prior saves and reports the failed change. Check keyboard and mobile navigation. Accounts, cloud sync, collection editing, and quiz belong to later slices.

## References and gaps

| Input | Evidence and disposition |
| --- | --- |
| Behavior | [Product specification](../product/specification.md), [Phase 1 UX](../product/ux.md), and [delivery plan](../technical/quality-delivery.md#first-vertical-slice-implementation-plan) at the baseline revision. [Acceptance cases](../product/evaluation.md) P1-01, P1-02, the guest subset of P1-03, and P1-09/11/12/13 apply. |
| Engineering | [Content and data](../technical/content-data.md) and [ADRs](../technical/adrs.md) T-02, T-03, T-04, T-05, and T-07 at the baseline revision. The existing locale shell and draft-only seed support setup verification. The catalog and guest persistence contracts still need scoped implementation checks. |
| Visual reference | Owner supplied [Hinki · Компоненты](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=3-14). The frame was empty before authoring. |
| Component proposal | [Browse & Save review board](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=29-34), Figma session `7fff2f73-cdea-432f-a3d0-8144a9a3e8c4`. The board contains the route card, ordered stop, place details, save state variants, empty library, and storage error. Figma readback and screenshot verified the four save-state labels and the retry instance. This is an editable Figma draft with an exact node reference. Owner approval and a pinned design revision remain open. |
| Screen draft | [Mobile screen board](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=34-19), Figma session `23537e62-b06c-4b16-af9c-4c05ad0ea05a`. The draft reuses components and takes photo hierarchy and bottom navigation cues from [the historic mockups](https://www.figma.com/design/kV6bjRo1QdFJZVA5DqERVp/Hinki?node-id=1-2). Visually checked six static Russian screens. Photo slots are placeholders. This draft supports visual review before Work Scope approves a runtime evaluation. |

## Handoff

Complete [Visual Direction](../../workflow/stages/visual-direction.md) review with the owner. Review the proposed hierarchy of route and stop information, the distinction between default and saved actions, and the wording of storage feedback. The proposal uses the current warm canvas and dark ink with a provisional green action color. Record feedback and the accepted design revision before planning dependent work. Return to intake if visual review changes the scope.

Bring the proposed `runtime-first` evaluation route to [Work Scope](../../workflow/stages/work-scope.md). Test the complete guest journey and its failure states on a narrow runnable candidate. Assess the catalog schema as a separately scoped code-only increment if its inputs are independent of visual decisions. Plan database publication checks, isolated browser evidence, and applicable independent review before implementation. No application checks were required for this intake.
