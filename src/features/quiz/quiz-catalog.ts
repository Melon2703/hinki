import { places, routes } from "@/features/catalog/mock-catalog";
import type { QuizCandidate } from "./match-quiz";

export const quizRegions = ["quiet-plateau", "willow-valley"] as const;
export const quizInterests = ["views", "nature", "water"] as const;
export const quizMinutes = { places: [15, 30], route: [60, 120] } as const;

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
    originRegion: quizRegions[index],
    durationMinutes: index === 0 ? 160 : 115,
    interests: index === 0 ? ["views", "nature"] : ["water", "nature"],
    placeStopIds: route.stopIds,
  })),
];
