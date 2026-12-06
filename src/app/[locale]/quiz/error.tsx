"use client";

import { PressButton } from "@/components/press-feedback";

import { usePathname } from "next/navigation";
import { catalogLocale } from "@/features/catalog/mock-catalog";
import { QuizState } from "@/features/quiz/quiz-state";

export default function QuizError({ retry }: { retry: () => void }) {
  const locale = catalogLocale(usePathname().split("/")[1]);
  const en = locale === "en";
  return (
    <QuizState
      locale={locale}
      title={en ? "Results couldn’t load" : "Не удалось загрузить результаты"}
      description={
        en
          ? "Your answers are saved for this attempt"
          : "Ваши ответы сохранены для этой попытки"
      }
    >
      <PressButton className="primary-action" type="button" onAction={retry}>
        {en ? "Try again" : "Попробовать ещё раз"}
      </PressButton>
    </QuizState>
  );
}
