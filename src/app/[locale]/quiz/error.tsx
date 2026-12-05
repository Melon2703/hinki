"use client";

import { usePathname } from "next/navigation";
import { catalogLocale } from "@/features/catalog/mock-catalog";
import { QuizState } from "@/features/quiz/quiz-state";

export default function QuizError({ reset }: { reset: () => void }) {
  const locale = catalogLocale(usePathname().split("/")[1]);
  const en = locale === "en";
  return (
    <QuizState
      locale={locale}
      title={en ? "Results couldn’t load" : "Не удалось загрузить результаты"}
      description={
        en
          ? "Your answers are saved for this attempt."
          : "Ваши ответы сохранены для этой попытки."
      }
    >
      <button className="primary-action" type="button" onClick={reset}>
        {en ? "Try again" : "Попробовать ещё раз"}
      </button>
    </QuizState>
  );
}
