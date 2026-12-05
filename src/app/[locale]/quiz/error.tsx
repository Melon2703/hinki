"use client";

import { usePathname } from "next/navigation";
import { catalogLocale, labels } from "@/features/catalog/mock-catalog";
import { Heading, Shell } from "@/features/catalog/presentation";

export default function QuizError({ reset }: { reset: () => void }) {
  const locale = catalogLocale(usePathname().split("/")[1]);
  const en = locale === "en";
  return (
    <Shell active="quiz" locale={locale} tinted>
      <Heading title={labels[locale].quiz} />
      <h2>
        {en ? "Results couldn’t load" : "Не удалось загрузить результаты"}
      </h2>
      <p>
        {en
          ? "You can try again with the same answers."
          : "Можно повторить подбор с теми же ответами."}
      </p>
      <button className="primary-action" type="button" onClick={reset}>
        {en ? "Try again" : "Попробовать ещё раз"}
      </button>
    </Shell>
  );
}
