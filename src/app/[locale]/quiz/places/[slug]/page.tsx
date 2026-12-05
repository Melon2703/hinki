import { notFound } from "next/navigation";
import { catalogLocale, places, routes } from "@/features/catalog/mock-catalog";
import { PlaceDetail } from "@/features/catalog/place-detail";
import { matchQuiz } from "@/features/quiz/match-quiz";
import { quizFixtures } from "@/features/quiz/quiz-catalog";
import { quizStep, readQuiz } from "@/features/quiz/quiz-query";

export default async function QuizPlace({
  params,
  searchParams,
}: PageProps<"/[locale]/quiz/places/[slug]">) {
  const { locale: param, slug } = await params;
  const locale = catalogLocale(param);
  const query = await searchParams;
  const run = readQuiz(query);
  const place = places.find(({ id }) => id === slug);
  if (!run || !place) notFound();
  const result = matchQuiz(run.answers, quizFixtures, "fixtures");
  const base = `/${locale}/quiz`;
  let back = `${quizStep(base, run.criteria, "result")}#quiz-place-${slug}`;
  if (result.kind === "route") {
    const route = routes.find(
      (item) =>
        item.id === result.routeId &&
        item.id === query.route &&
        item.stopIds.includes(slug),
    );
    if (!route) notFound();
    const view = query.view === "grid" ? "grid" : "carousel";
    back = `${base}/routes/${route.id}?view=${view}&stop=${route.stopIds.indexOf(slug)}&${run.criteria}`;
  } else if (result.kind !== "places" || !result.placeIds.includes(slug)) {
    notFound();
  }
  return <PlaceDetail place={place} locale={locale} back={back} inQuiz />;
}
