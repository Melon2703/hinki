import type { QuizAnswers } from "./match-quiz";
import { quizInterests, quizMinutes, quizRegions } from "./quiz-catalog";

type Query = Record<string, string | string[] | undefined>;

export function readQuiz(query: Query) {
  const resultType =
    query.kind === "places" || query.kind === "route" ? query.kind : undefined;
  if (!resultType) return null;
  const region = quizRegions.find((key) => key === query.region);
  const availableMinutes = quizMinutes[resultType].find(
    (minutes) => String(minutes) === query.minutes,
  );
  const selected =
    typeof query.interest === "string"
      ? [query.interest]
      : (query.interest ?? []);
  const interests =
    query.interest === "any" || selected.includes("any")
      ? []
      : quizInterests.filter((key) => selected.includes(key));
  const answers: QuizAnswers = {
    resultType,
    region,
    availableMinutes,
    interests,
  };
  const criteria = new URLSearchParams({ kind: resultType });
  if (region) criteria.set("region", region);
  if (availableMinutes) criteria.set("minutes", String(availableMinutes));
  for (const interest of interests) criteria.append("interest", interest);
  return { answers, criteria };
}

export function quizStep(
  base: string,
  criteria: URLSearchParams,
  step: string,
) {
  const query = new URLSearchParams(criteria);
  query.set("step", step);
  return `${base}?${query}`;
}
