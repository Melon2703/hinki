export type QuizAnswers = {
  resultType: "places" | "route";
  region?: string;
  availableMinutes?: number;
  transport?: string;
  interests: readonly string[];
};

type CatalogFacts = {
  id: string;
  publicationStatus: "draft" | "published" | "withdrawn";
  isMock: boolean;
  supportedTransport: readonly string[] | null;
  interests: readonly string[];
};

export type QuizCandidate = CatalogFacts &
  (
    | { kind: "place"; region: string | null; visitMinutesMax: number | null }
    | {
        kind: "route";
        originRegion: string | null;
        durationMinutes: number | null;
        // Place references in the complete authored route, in authored order.
        placeStopIds: readonly string[];
      }
  );

type ConstraintStatus = "met" | "unmet" | "unconfirmed";

export type MatchReason = { candidateId: string } & (
  | {
      criterion: "region";
      status: ConstraintStatus;
      requested: string;
      region: string | null;
    }
  | {
      criterion: "time";
      status: ConstraintStatus;
      limit: number;
      minutes: number | null;
    }
  | {
      criterion: "transport";
      status: ConstraintStatus;
      requested: string;
      supported: readonly string[] | null;
    }
  | { criterion: "interests"; matched: readonly string[] }
);

type Fit = "match" | "closest";

export type MatchResult =
  | { kind: "places"; placeIds: string[]; fit: Fit; reasons: MatchReason[] }
  | { kind: "route"; routeId: string; fit: Fit; reasons: MatchReason[] }
  | { kind: "none"; reason: "no_published_candidate" };

function constraintStatus<T>(
  value: T | null,
  meets: (known: T) => boolean,
): ConstraintStatus {
  if (value === null) return "unconfirmed";
  return meets(value) ? "met" : "unmet";
}

function evaluate(
  candidate: QuizCandidate,
  answers: QuizAnswers,
  interests: ReadonlySet<string>,
) {
  const candidateId = candidate.id;
  const reasons: MatchReason[] = [];
  const region =
    candidate.kind === "place" ? candidate.region : candidate.originRegion;
  const minutes =
    candidate.kind === "place"
      ? candidate.visitMinutesMax
      : candidate.durationMinutes;

  if (answers.region !== undefined) {
    const requested = answers.region;
    reasons.push({
      candidateId,
      criterion: "region",
      status: constraintStatus(region, (value) => value === requested),
      requested,
      region,
    });
  }

  if (answers.availableMinutes !== undefined) {
    const limit = answers.availableMinutes;
    reasons.push({
      candidateId,
      criterion: "time",
      status: constraintStatus(minutes, (value) => value <= limit),
      limit,
      minutes,
    });
  }

  if (answers.transport !== undefined) {
    const requested = answers.transport;
    reasons.push({
      candidateId,
      criterion: "transport",
      status: constraintStatus(candidate.supportedTransport, (value) =>
        value.includes(requested),
      ),
      requested,
      supported: candidate.supportedTransport,
    });
  }

  const unmetCount = reasons.filter(
    (reason) => "status" in reason && reason.status !== "met",
  ).length;
  const matched = [...new Set(candidate.interests)]
    .filter((interest) => interests.has(interest))
    .sort();
  if (interests.size > 0)
    reasons.push({ candidateId, criterion: "interests", matched });
  return { candidateId, unmetCount, overlap: matched.length, reasons };
}

/** Matches validated answers against one catalog snapshot. IDs are canonical ASCII keys. */
export function matchQuiz(
  answers: QuizAnswers,
  candidates: readonly QuizCandidate[],
  scope: "published" | "fixtures" = "published",
): MatchResult {
  const published = candidates.filter(
    (candidate) =>
      candidate.publicationStatus === "published" &&
      candidate.isMock === (scope === "fixtures"),
  );
  const publishedPlaceIds = new Set(
    published
      .filter((candidate) => candidate.kind === "place")
      .map(({ id }) => id),
  );
  const requestedInterests = new Set(answers.interests);

  const ranked = published
    .filter((candidate) =>
      answers.resultType === "places"
        ? candidate.kind === "place"
        : candidate.kind === "route" &&
          candidate.placeStopIds.length > 0 &&
          candidate.placeStopIds.every((id) => publishedPlaceIds.has(id)),
    )
    .map((candidate) => evaluate(candidate, answers, requestedInterests))
    .sort(
      (a, b) =>
        a.unmetCount - b.unmetCount ||
        b.overlap - a.overlap ||
        (a.candidateId < b.candidateId
          ? -1
          : Number(a.candidateId > b.candidateId)),
    );

  const best = ranked[0];
  if (!best) return { kind: "none", reason: "no_published_candidate" };

  const isStandard = (entry: (typeof ranked)[number]) =>
    entry.unmetCount === 0 &&
    (requestedInterests.size === 0 || entry.overlap > 0);
  const fit = isStandard(best) ? "match" : "closest";

  if (answers.resultType === "route") {
    return {
      kind: "route",
      routeId: best.candidateId,
      fit,
      reasons: best.reasons,
    };
  }

  const selected =
    fit === "match" ? ranked.filter(isStandard).slice(0, 5) : [best];
  return {
    kind: "places",
    placeIds: selected.map(({ candidateId }) => candidateId),
    fit,
    reasons: selected.flatMap(({ reasons }) => reasons),
  };
}
