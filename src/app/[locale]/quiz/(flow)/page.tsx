import { connection } from "next/server";
import { catalogLocale } from "@/features/catalog/mock-catalog";
import { QuizFlow } from "@/features/quiz/quiz-flow";

export default async function QuizPage({
  params,
}: PageProps<"/[locale]/quiz">) {
  // Render direct links with the requested quiz step in the initial HTML.
  await connection();
  return <QuizFlow locale={catalogLocale((await params).locale)} />;
}
