import {
  fixturePlaces as places,
  fixtureRoutes as routes,
} from "@/features/catalog/mock-catalog";
import { olyaSamtskheQuizCandidate } from "@/features/catalog/editorial/olya-samtskhe";
import { matchQuiz, type QuizAnswers, type QuizCandidate } from "./match-quiz";

export const quizRegions = [
  "quiet-plateau",
  "willow-valley",
  "tbilisi",
] as const;
export const quizInterests = [
  "views",
  "nature",
  "water",
  "local-culture",
] as const;
export const quizMinutes = { places: [15, 30], route: [60, 120, 930] } as const;

const fixtureFacts = {
  isMock: true,
  publicationStatus: "published",
  supportedTransport: ["walk"],
} as const;

// Fictional matching facts for the existing preview catalog. Route durations
// represent the entire itinerary, including time between stops.
export const quizFixtures: readonly QuizCandidate[] = [
  ...places.map((place, index): QuizCandidate => ({
    ...fixtureFacts,
    kind: "place",
    id: place.id,
    region: quizRegions[index < 5 ? 0 : 1],
    visitMinutesMax: place.minutes,
    interests:
      place.terrain === "rock"
        ? ["views"]
        : place.terrain === "water"
          ? ["water", "nature"]
          : ["nature"],
  })),
  ...routes.map((route, index): QuizCandidate => ({
    ...fixtureFacts,
    kind: "route",
    id: route.id,
    originRegion: route.originRegion,
    durationMinutes: route.durationMinutes,
    interests: index === 0 ? ["views", "nature"] : ["water", "nature"],
    placeStopIds: route.stopIds,
  })),
];

const editorialCandidates: readonly QuizCandidate[] = [
  olyaSamtskheQuizCandidate,
  ...olyaSamtskheQuizCandidate.placeStopIds.map((id): QuizCandidate => ({
    kind: "place",
    id,
    publicationStatus: "published",
    isMock: false,
    region: "samtskhe-javakheti",
    visitMinutesMax: null,
    interests: [],
    supportedTransport: null,
  })),
];

export function matchCatalogQuiz(answers: QuizAnswers) {
  const editorialRoute =
    answers.resultType === "route" &&
    (answers.region === "tbilisi" ||
      (!answers.region &&
        (answers.availableMinutes === 930 ||
          answers.interests.includes("local-culture"))));
  return editorialRoute
    ? matchQuiz(answers, editorialCandidates)
    : matchQuiz(answers, quizFixtures, "fixtures");
}
