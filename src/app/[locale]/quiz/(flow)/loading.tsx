"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { catalogLocale, type Locale } from "@/features/catalog/mock-catalog";
import { QuizFlow, QuizScreen } from "@/features/quiz/quiz-flow";

function QuizLoading({ locale }: { locale: Locale }) {
  const query = useSearchParams();
  return query.has("kind") ? (
    <div inert aria-busy="true">
      <QuizFlow locale={locale} />
    </div>
  ) : (
    <QuizScreen locale={locale} loading />
  );
}

export default function Loading() {
  const locale = catalogLocale(usePathname().split("/")[1]);
  return (
    <Suspense fallback={<QuizScreen locale={locale} loading />}>
      <QuizLoading locale={locale} />
    </Suspense>
  );
}
