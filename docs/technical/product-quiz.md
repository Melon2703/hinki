# 03 — Product interaction and deterministic quiz

P02–P05, P10 O05–O16; D422–D425. No automatic itinerary construction. Proposed UX details are working defaults, subject to prototype testing.

## Navigation and rendering

Use localized public routes `/{locale}`, `/routes`, `/routes/[slug]`, `/places`, `/places/[slug]`, `/quiz`; `/library`, `/library/collections/[id]`, `/profile` and `/trip` as corresponding slices land. Default `/` redirects to preferred supported locale (RU default for initial audience); preserve explicit locale links. Mobile navigation: Home, Quiz, Library; Home prominently links to Routes and Places and shows an active trip shortcut only when present. Profile via avatar. Desktop same hierarchy. No forced onboarding, dashboard, account wall, disabled feature teaser or feed. Public browsing independent of quiz.

Cards share image, title, region, practical facts, save button and route/collection context. Route overview includes stop sequence and auxiliary transfers/activities (not necessarily their own place cards); place detail can open standalone URL and return to scroll/index context. Use native horizontal scroll snap with previous/next controls and keyboard; details link vertically, browser back and explicit back preserve context. Route order must never change by sorting recommendations. Reduced motion, focus restoration, semantic headings, alt text, adequate contrast, accessible form labels and touch targets. Simple CSS transitions; only add gesture/motion library if native interaction fails tested UX. Figma is a historical reference, not reviewed; validate revised navigation and prototype before polishing. UI messages RU/EN; editorial content language clearly labeled; for public launch require reviewed translations of public entries intended for both locales. Do not pretend untranslated text is EN.

## Quiz design (O05–O07, O13)

Choose result type explicitly in first question: `places` or `route`. This avoids unclear automatic selection, guarantees two paths and removes hidden tradeoffs. Keep 3–5 relevant questions provisionally; adapt available options to actual catalog, not a generic preference questionnaire. Candidate questions: region/origin, available time, transport, interests. Ask accessibility/season only if meaningful coverage and supported options; distinguish mandatory constraints from optional preferences. For route use origin and time budget; for places use region and individual visit time, not total collection duration. Provide `any`/skip only for optional fields. Users can edit earlier answers, navigate back, reset; no raw free-text answer. No question that cannot affect current matching. Show honest no-match if coverage insufficient rather than hiding all difficult choices. Exact wording and taxonomy validated with expert/pilot, not owner technical polling.

Proposed ordinary TS contracts (design sketches, not implemented):

```
type QuizAnswers = {
  resultType: 'places' | 'route';
  region?: RegionKey;
  availableMinutes?: number;
  transport?: TransportKey;
  interests: InterestKey[];
  // Add explicitly supported critical constraints when content has coverage.
};
type MatchResult =
  | { kind: 'places'; placeIds: string[]; reasons: MatchReason[] }
  | { kind: 'route'; routeId: string; reasons: MatchReason[] }
  | { kind: 'none'; reason: 'no_eligible_match' | 'no_preference_match' };
```

MatchReason is a finite editorial message key and supporting public attribute; no generated explanations or match percentages. Input schema permits only known bounded enums and finite integer durations. Server reads public candidate projection (not all source text) in one consistent DB snapshot/query, validates shape; route candidates have published complete stops. Pure `matchQuiz(answers, candidates)` neither mutates data nor calls network. Return stable IDs with public display projection from same snapshot. A stale result is revalidated when opened/saved; withdrawal shows unavailable, not a silent substitute. No persistent quiz result entity necessary initially.

### Matching policy (provisional until expert validation)

1. Select published candidates of requested kind. Never include mock in real deployment, withdrawn content, or references to nonpublished required stops.
2. Hard filters: supplied region/origin, supplied transport when applicable, available time (route authored duration <= budget; place maximum visit estimate <= budget), explicitly requested critical restrictions. Unknown required value fails; do not treat an empty/unknown transport list as universal compatibility. If season/date is actually asked, check authored conditions; otherwise never claim date-specific verification. A place result is a set of options, not a schedule or total time guarantee. Do not infer current roads/hours or disability access from tags. If answer `any` leaves an attribute unspecified, unknown may appear with caveat, unless editorial publication safety rules prohibit it.
3. Soft interests: count distinct overlapping reviewed interest tags. If interests supplied, require at least one overlap as working relevance gate. If no interests supplied, all hard-eligible candidates have equal soft relevance. No external ratings, popularity bias or invented preference scores. Sort descending by overlap, then stable canonical ID ascending (bytewise comparator, not locale-dependent). Return one route or up to five places as initial cap. Equal-ranked alternatives are valid; deterministic tie-break is engineering policy, not quality claim. No hidden route adaptation, mixing stops or generated route fallback.
4. If no candidate, return explicit no-match reason. Show edit answers and browse links; never relax constraints automatically or return arbitrary alternative as fit. Explanations name matched known attributes and material unknown facts. The same normalized answers + same catalog projection + code produce same result. No route is promised feasible for a specific date.
5. Validate references and result kind, display existing authored route intact or place collection. A user may explicitly save a returned collection as a new personal collection; never overwrite previous saved data. Result is transient unless saved; no history entry from opening quiz. sessionStorage holds non-sensitive answers and previous valid result IDs for same-tab resume; validate on read, reset with user action, do not retain after explicit clear. If server fails, preserve answers and prior valid result with stale/error indicator and retry; distinguish failure from no-match.

Complexity O(n * k + n log n) for n candidates and k small attribute checks. A scan and sort is simplest for the expected small catalog. SQL prefilter, indexes or top-k selection only if measured cost warrants. Compare filter-only and overlap ranking on same expert fixture set; use no hidden numeric weights. A universal rules engine, search service and routing solver are not warranted.

## Library, sharing and manual trip

Guest can save/unsave a place immediately from list/detail; collections are distinct from bookmarks. Adding to collection need not globally bookmark, define UI explicitly; deleting a bookmark does not remove collection references. Create, rename, add/remove/reorder and delete collections with confirmation or undo. Saved routes point to authored route, not editable copy. For content updates show current published route with update notice if revision changed; active trip retains start snapshot. Private library never indexed; sharing authored content uses canonical URL and Web Share API where supported, copy link fallback. Collection share by explicit action: initially copy a localized list of public place links (preview to avoid exposing title/private content inadvertently); no public collection accounts or private URL token infrastructure. Sharing a route never reveals account/progress.

Manual Active Trip in slice 4: explicit start from route, store safe ordered snapshot and route revision, mark visited/unvisited, resume, complete/abandon. Guest stores only local data; account stores owner data. Only one active trip at a time provisionally; prompt before replacing, keep prior progress unless explicitly abandoned. A content withdrawal shows warning and blocks unavailable details; no route edits or background monitoring. Per-stop external navigation uses Google Maps URL constructed from approved coordinates or verified address; do not send user location (maps app handles it). No built-in map, GPS, route recalculation, external API key or automatic opening. Profile supports language, optional account, privacy/export/delete, contact/feedback and About; no public profile or extensive preference store. Meaningful quiz recents only if user research shows need; same-tab resume sufficient initially.
