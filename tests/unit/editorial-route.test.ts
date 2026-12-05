import assert from "node:assert/strict";
import test from "node:test";
import {
  olyaSamtskhe,
  olyaSamtskheQuizCandidate,
} from "../../src/features/catalog/editorial/olya-samtskhe.ts";
import {
  matchQuiz,
  type QuizAnswers,
  type QuizCandidate,
} from "../../src/features/quiz/match-quiz.ts";

const answers = {
  resultType: "route",
  region: "tbilisi",
  availableMinutes: 930,
  interests: ["nature", "local-culture"],
} satisfies QuizAnswers;

const stops = olyaSamtskheQuizCandidate.placeStopIds.map(
  (id): QuizCandidate => ({
    kind: "place",
    id,
    publicationStatus: "published",
    isMock: false,
    supportedTransport: null,
    interests: [],
    region: "samtskhe-javakheti",
    visitMinutesMax: null,
  }),
);

test("Olya's draft does not appear in public quiz results even with matching answers", () => {
  assert.deepEqual(
    matchQuiz(answers, [
      ...stops,
      { ...olyaSamtskheQuizCandidate, publicationStatus: "draft" },
    ]),
    {
      kind: "none",
      reason: "no_published_candidate",
    },
  );
});

test("the reviewed projection can match a full day and explains a shorter budget", () => {
  assert.deepEqual(olyaSamtskheQuizCandidate.placeStopIds, [
    "akhaltsikhe-castle",
    "vardzia",
    "borjomi-ekaterine-spring",
  ]);
  assert.equal(olyaSamtskhe.pace, "packed");
  const reviewed = [
    ...stops,
    { ...olyaSamtskheQuizCandidate, publicationStatus: "published" as const },
  ];
  const fullDay = matchQuiz(answers, reviewed);
  assert.equal(fullDay.kind, "route");
  assert.equal(fullDay.fit, "match");
  assert.ok(
    fullDay.reasons.some(
      (reason) =>
        reason.criterion === "interests" && reason.matched.length === 2,
    ),
  );
  const shortDay = matchQuiz({ ...answers, availableMinutes: 120 }, reviewed);
  assert.equal(shortDay.kind, "route");
  assert.equal(shortDay.fit, "closest");
  assert.ok(
    shortDay.reasons.some(
      (reason) =>
        reason.criterion === "time" &&
        reason.status === "unmet" &&
        reason.minutes === 930,
    ),
  );
});
