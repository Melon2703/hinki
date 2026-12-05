import { notFound } from "next/navigation";
import { catalogLocale, routes } from "@/features/catalog/mock-catalog";
import { RouteDetail } from "@/features/catalog/route-detail";
import { matchQuiz } from "@/features/quiz/match-quiz";
import { quizFixtures } from "@/features/quiz/quiz-catalog";
import { quizStep, readQuiz } from "@/features/quiz/quiz-query";

export default async function QuizRoute({
  params,
  searchParams,
}: PageProps<"/[locale]/quiz/routes/[slug]">) {
  const { locale: param, slug } = await params;
  const locale = catalogLocale(param);
  const query = await searchParams;
  const run = readQuiz(query);
  const route = routes.find(({ id }) => id === slug);
  if (!run || !route) notFound();
  const result = matchQuiz(run.answers, quizFixtures, "fixtures");
  if (result.kind !== "route" || result.routeId !== slug) notFound();
  const base = `/${locale}/quiz`;
  const back = quizStep(
    base,
    run.criteria,
    result.fit === "closest" ? "result" : "interests",
  );
  return (
    <RouteDetail
      locale={locale}
      route={route}
      query={query}
      quiz={{ criteria: run.criteria.toString(), back }}
    />
  );
}
