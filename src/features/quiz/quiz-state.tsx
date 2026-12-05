import type { ReactNode } from "react";
import { labels, type Locale } from "@/features/catalog/mock-catalog";
import { Heading, Shell } from "@/features/catalog/presentation";

export function QuizState({
  locale,
  title,
  description,
  children,
}: {
  locale: Locale;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Shell active="quiz" locale={locale} quizLayout>
      <Heading title={labels[locale].quiz} />
      <div className="quiz-content quiz-state">
        <div className="quiz-message">
          <h2>{title}</h2>
          <p className="quiz-instructions">{description}</p>
        </div>
        {children}
      </div>
    </Shell>
  );
}
