import assert from "node:assert/strict";
import test from "node:test";
import {
  matchQuiz,
  type QuizCandidate,
} from "../../src/features/quiz/match-quiz.ts";

const place = (
  id: string,
  facts: Partial<Extract<QuizCandidate, { kind: "place" }>> = {},
): Extract<QuizCandidate, { kind: "place" }> => ({
  kind: "place",
  id,
  publicationStatus: "published",
  isMock: false,
  region: "quiet-plateau",
  visitMinutesMax: 30,
  supportedTransport: ["walk"],
  interests: ["views"],
  ...facts,
});

test("returns the five best places in stable order using distinct interests", () => {
  const answers = {
    resultType: "places",
    availableMinutes: 30,
    interests: ["nature", "views", "nature"],
  } as const;
  const candidates = [
    place("e"),
    place("d"),
    place("c"),
    place("b", { interests: ["views", "views"] }),
    place("a"),
    place("z", { interests: ["views", "nature", "nature"] }),
    place("too-long", { visitMinutesMax: 31, interests: ["views", "nature"] }),
  ];

  const result = matchQuiz(answers, candidates);
  assert.equal(result.kind, "places");
  assert.equal(result.fit, "match");
  assert.deepEqual(result.placeIds, ["z", "a", "b", "c", "d"]);
  assert.deepEqual(matchQuiz(answers, [...candidates].reverse()), result);
});

const route = (
  id: string,
  facts: Partial<Extract<QuizCandidate, { kind: "route" }>> = {},
): Extract<QuizCandidate, { kind: "route" }> => ({
  kind: "route",
  id,
  publicationStatus: "published",
  isMock: false,
  originRegion: "quiet-plateau",
  durationMinutes: 120,
  supportedTransport: ["walk"],
  interests: ["views"],
  placeStopIds: ["stop-b", "stop-a"],
  ...facts,
});

test("selects a complete published route by its origin and authored duration", () => {
  const selected = route("walkable-route");
  const candidates = [
    place("stop-a"),
    place("stop-b"),
    place("old-stop", { publicationStatus: "withdrawn" }),
    place("mock-stop", { isMock: true }),
    route("a-withdrawn-stop", { placeStopIds: ["old-stop"] }),
    route("b-missing-stop", { placeStopIds: ["missing-stop"] }),
    route("c-mock-stop", { placeStopIds: ["mock-stop"] }),
    route("d-empty", { placeStopIds: [] }),
    route("e-too-long", { durationMinutes: 121 }),
    route("f-wrong-origin", { originRegion: "willow-valley" }),
    route("g-draft", { publicationStatus: "draft" }),
    route("h-mock", { isMock: true }),
    route("i-no-walking", { supportedTransport: [] }),
    selected,
  ];

  const result = matchQuiz(
    {
      resultType: "route",
      region: "quiet-plateau",
      availableMinutes: 120,
      transport: "walk",
      interests: ["views"],
    },
    candidates,
  );

  assert.equal(result.kind, "route");
  assert.equal(result.fit, "match");
  assert.equal(result.routeId, "walkable-route");
  assert.deepEqual(selected.placeStopIds, ["stop-b", "stop-a"]);
});

test("returns one closest place by criteria, interests and stable ID, with explicit discrepancies", () => {
  const result = matchQuiz(
    {
      resultType: "places",
      region: "quiet-plateau",
      availableMinutes: 20,
      transport: "walk",
      interests: ["views"],
    },
    [
      place("a-no-interest", { visitMinutesMax: 25, interests: ["water"] }),
      place("a-three-misses", {
        region: "willow-valley",
        visitMinutesMax: 30,
        supportedTransport: [],
      }),
      place("b-unknown", { visitMinutesMax: null }),
      place("c-known", { visitMinutesMax: 25 }),
      place("a-withdrawn", {
        publicationStatus: "withdrawn",
        visitMinutesMax: 15,
      }),
      place("a-mock", { isMock: true, visitMinutesMax: 15 }),
    ],
  );

  assert.equal(result.kind, "places");
  assert.equal(result.fit, "closest");
  assert.deepEqual(result.placeIds, ["b-unknown"]);
  assert.deepEqual(
    result.reasons.filter(({ criterion }) => criterion === "time"),
    [
      {
        candidateId: "b-unknown",
        criterion: "time",
        status: "unconfirmed",
        limit: 20,
        minutes: null,
      },
    ],
  );
});

test("explains a route beyond the time limit without changing the user's criteria", () => {
  const answers = {
    resultType: "route",
    availableMinutes: 120,
    interests: [],
  } as const;
  const result = matchQuiz(answers, [
    place("stop-a"),
    place("stop-b"),
    route("longer-route", { durationMinutes: 160 }),
  ]);

  assert.equal(result.kind, "route");
  assert.equal(result.fit, "closest");
  assert.equal(result.routeId, "longer-route");
  assert.deepEqual(result.reasons, [
    {
      candidateId: "longer-route",
      criterion: "time",
      status: "unmet",
      limit: 120,
      minutes: 160,
    },
  ]);
  assert.equal(answers.availableMinutes, 120);
});

test("explains absent interest overlap, known unsupported transport and unknown transport separately", () => {
  const answers = {
    resultType: "places",
    transport: "walk",
    interests: ["water"],
  } as const;
  for (const [supportedTransport, status] of [
    [["walk"], "met"],
    [[], "unmet"],
    [null, "unconfirmed"],
  ] as const) {
    const result = matchQuiz(answers, [
      place("only-place", { supportedTransport }),
    ]);
    assert.equal(result.kind, "places");
    assert.equal(result.fit, "closest");
    assert.deepEqual(result.reasons, [
      {
        candidateId: "only-place",
        criterion: "transport",
        status,
        requested: "walk",
        supported: supportedTransport,
      },
      { candidateId: "only-place", criterion: "interests", matched: [] },
    ]);
  }
});

test("reports an empty result when there are no valid candidates of the requested kind", () => {
  assert.deepEqual(
    matchQuiz({ resultType: "route", interests: [] }, [
      place("stop-a"),
      route("unavailable", { placeStopIds: ["missing"] }),
    ]),
    { kind: "none", reason: "no_published_candidate" },
  );
});

test("fictional preview matching never mixes fixture and live catalog entries", () => {
  const answers = { resultType: "places", interests: [] } as const;
  const candidates = [place("published"), place("fictional", { isMock: true })];
  const live = matchQuiz(answers, candidates);
  const preview = matchQuiz(answers, candidates, "fixtures");
  assert.equal(live.kind, "places");
  assert.equal(preview.kind, "places");
  assert.deepEqual(live.placeIds, ["published"]);
  assert.deepEqual(preview.placeIds, ["fictional"]);
});
