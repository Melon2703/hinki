import { PressLink } from "@/components/press-feedback";
import { labels, type Locale } from "@/features/catalog/mock-catalog";
import { Heading, Shell } from "@/features/catalog/presentation";
import { QuizIcon } from "./quiz-icon";

export function QuizIntro({
  locale,
  loading = false,
}: {
  locale: Locale;
  loading?: boolean;
}) {
  const en = locale === "en";
  const t = labels[locale];
  const options = [
    { kind: "places", icon: "places", label: t.places },
    {
      kind: "route",
      icon: "routes",
      label: en ? "An authored route" : "Авторский маршрут",
    },
  ];
  return (
    <Shell quizLayout>
      <Heading primary title={t.quiz} />
      <div className="quiz-content" aria-busy={loading || undefined}>
        <p className="quiz-progress">
          {en ? "Question 1 of 4" : "Вопрос 1 из 4"}
        </p>
        <div className="quiz-message">
          <h2>
            {en ? "What would you like to find?" : "Что вы хотите найти?"}
          </h2>
        </div>
        <div className="quiz-options">
          {options.map(({ kind, icon, label }) =>
            loading ? (
              <div key={kind} className="quiz-option">
                <span className="press-visual">
                  <QuizIcon name={icon} />
                  {label}
                </span>
              </div>
            ) : (
              <PressLink
                key={kind}
                className="quiz-option"
                href={`/${locale}/quiz?kind=${kind}`}
                local
              >
                <QuizIcon name={icon} />
                {label}
              </PressLink>
            ),
          )}
        </div>
      </div>
    </Shell>
  );
}
