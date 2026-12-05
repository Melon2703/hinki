import Link from "next/link";
import {
  catalogLocale,
  labels,
  places,
  routes,
} from "@/features/catalog/mock-catalog";
import {
  Art,
  Heading,
  PlaceCard,
  RouteCard,
  Shell,
} from "@/features/catalog/presentation";
import { RouteDetail } from "@/features/catalog/route-detail";
import { matchQuiz, type MatchReason } from "@/features/quiz/match-quiz";
import {
  quizFixtures,
  quizInterests,
  quizMinutes,
  quizRegions,
} from "@/features/quiz/quiz-catalog";
import { QuizOptions } from "@/features/quiz/quiz-options";
import { QuizIcon } from "@/features/quiz/quiz-icon";
import { quizStep, readQuiz } from "@/features/quiz/quiz-query";
import { notFound } from "next/navigation";

const regionalNames = {
  en: ["Quiet Plateau", "Willow Valley"],
  ru: ["Тихое плато", "Ивовая долина"],
};
const interestNames = {
  en: ["Views", "Nature", "Water"],
  ru: ["Виды", "Природа", "Вода"],
};

function explain(reason: MatchReason, en: boolean) {
  if (reason.criterion === "interests") {
    if (reason.matched.length) return null;
    return en
      ? "The catalog has no confirmed matches for your interests."
      : "В каталоге нет подтверждённых совпадений с вашими интересами.";
  }
  if (reason.status === "met") return null;
  if (reason.criterion === "time") {
    if (reason.minutes === null)
      return en
        ? "The duration is unconfirmed."
        : "Длительность не подтверждена.";
    return en
      ? `It takes ${reason.minutes} min, compared with your ${reason.limit}-minute limit.`
      : `Длительность — ${reason.minutes} мин при вашем лимите ${reason.limit} мин.`;
  }
  if (reason.criterion === "region") {
    if (reason.status === "unconfirmed")
      return en ? "The region is unconfirmed." : "Регион не подтверждён.";
    return en
      ? "It falls outside your selected region."
      : "Вариант находится за пределами выбранного региона.";
  }
  if (reason.status === "unmet")
    return en
      ? "This option does not support your selected transport."
      : "Для этого варианта не подходит выбранный транспорт.";
  return en
    ? "Your transport preference is unconfirmed for this option."
    : "Выбранный способ передвижения для этого варианта не подтверждён.";
}

export default async function QuizPage({
  params,
  searchParams,
}: PageProps<"/[locale]/quiz">) {
  const locale = catalogLocale((await params).locale);
  const en = locale === "en";
  const t = labels[locale];
  const base = `/${locale}/quiz`;
  const query = await searchParams;
  const run = readQuiz(query);
  const step = !run
    ? "type"
    : ["time", "interests", "result"].includes(String(query.step))
      ? query.step
      : "region";

  if (run && step === "result") {
    const { answers, criteria } = run;
    const edit = quizStep(base, criteria, "interests");
    const result = matchQuiz(answers, quizFixtures, "fixtures");
    const route =
      result.kind === "route"
        ? routes.find(({ id }) => id === result.routeId)
        : undefined;
    if (result.kind === "route" && result.fit === "match") {
      if (!route) notFound();
      return (
        <RouteDetail
          route={route}
          locale={locale}
          query={query}
          quiz={{ back: edit, criteria: criteria.toString() }}
        />
      );
    }
    const closest = result.kind !== "none" && result.fit === "closest";
    const placeIds = result.kind === "places" ? result.placeIds : [];
    return (
      <Shell
        active="quiz"
        locale={locale}
        tinted={closest || result.kind === "none"}
      >
        <Heading
          title={
            closest
              ? en
                ? "Closest match"
                : "Ближайший вариант"
              : result.kind === "none"
                ? en
                  ? "No results available"
                  : "Варианты недоступны"
                : t.places
          }
        />
        {closest &&
          result.reasons.map((reason) => {
            const text = explain(reason, en);
            return (
              text && (
                <p className="quiz-explanation" key={reason.criterion}>
                  {text}
                </p>
              )
            );
          })}
        <div className="catalog-list">
          {placeIds.map((id) => {
            const place = places.find((item) => item.id === id);
            if (!place) return null;
            return (
              <PlaceCard
                key={id}
                place={place}
                locale={locale}
                href={`${base}/places/${id}?${criteria}`}
                anchor={`quiz-place-${id}`}
              />
            );
          })}
          {route && (
            <RouteCard
              route={route}
              locale={locale}
              href={`${base}/routes/${route.id}?${criteria}`}
            />
          )}
        </div>
        <Link className="primary-action" href={edit}>
          {en ? "Edit criteria" : "Изменить критерии подбора"}
        </Link>
      </Shell>
    );
  }

  const criteria = run?.criteria ?? new URLSearchParams();
  const kind = run?.answers.resultType;
  const next =
    step === "region" ? "time" : step === "time" ? "interests" : "result";
  const previous =
    step === "interests" ? "time" : step === "time" ? "region" : "type";
  const field =
    step === "region" ? "region" : step === "time" ? "minutes" : "interest";
  const number =
    step === "type" ? 1 : step === "region" ? 2 : step === "time" ? 3 : 4;
  const title =
    step === "type"
      ? en
        ? "What would you like to find?"
        : "Что вы хотите найти?"
      : step === "region"
        ? kind === "places"
          ? en
            ? "Which region?"
            : "Какой регион?"
          : en
            ? "Where will you start?"
            : "Откуда начнёте поездку?"
        : step === "time"
          ? kind === "places"
            ? en
              ? "How long per place?"
              : "Сколько времени на место?"
            : en
              ? "How much time do you have?"
              : "Сколько у вас времени?"
          : en
            ? "What interests you?"
            : "Что вам интересно?";
  const options =
    step === "region"
      ? [
          ...quizRegions.map((key, i) => ({
            key,
            label: regionalNames[locale][i],
            icon: i === 0 ? "elevation" : "map",
          })),
          {
            key: "any",
            label: en ? "Any region" : "Любой регион",
            icon: "locate",
          },
        ]
      : step === "time" && kind
        ? [
            ...quizMinutes[kind].map((minutes) => ({
              key: String(minutes),
              label: en
                ? minutes < 60
                  ? `Up to ${minutes} min`
                  : minutes === 60
                    ? "Up to 1 hour"
                    : "Up to 2 hours"
                : minutes < 60
                  ? `До ${minutes} мин`
                  : minutes === 60
                    ? "До 1 часа"
                    : "До 2 часов",
              icon: minutes === 30 ? "duration-30" : "duration",
            })),
            {
              key: "any",
              label: en ? "Any duration" : "Любая длительность",
              icon: "infinity",
            },
          ]
        : [
            ...quizInterests.map((key, i) => ({
              key,
              label: interestNames[locale][i],
              icon: i === 0 ? "viewpoint" : key,
            })),
            {
              key: "any",
              label: en ? "No preference" : "Любые интересы",
              icon: "filter",
            },
          ];

  return (
    <Shell active="quiz" locale={locale} tinted>
      <Heading title={t.quiz} />
      {step !== "type" && (
        <Link
          className="round-action quiz-back"
          aria-label={t.back}
          href={previous === "type" ? base : quizStep(base, criteria, previous)}
        >
          <Art name="back" width={24} height={24} />
        </Link>
      )}
      <div className="quiz-content">
        <p className="quiz-progress">
          {en ? `Question ${number} of 4` : `Вопрос ${number} из 4`}
        </p>
        <h2 id="quiz-question">{title}</h2>
        {step === "type" ? (
          <>
            <div className="quiz-options">
              <Link className="quiz-option" href={`${base}?kind=places`}>
                <QuizIcon name="places" />
                {t.places}
              </Link>
              <Link className="quiz-option" href={`${base}?kind=route`}>
                <QuizIcon name="routes" />
                {en ? "An authored route" : "Авторский маршрут"}
              </Link>
            </div>
            <p className="quiz-progress"></p>
          </>
        ) : (
          <form action={base} className="quiz-form">
            {[...criteria]
              .filter(([name]) => name !== field)
              .map(([name, value]) => (
                <input
                  key={`${name}:${value}`}
                  type="hidden"
                  name={name}
                  value={value}
                />
              ))}
            <input type="hidden" name="step" value={next} />
            {field === "interest" && (
              <p className="quiz-instructions">
                {en
                  ? "Choose any that apply."
                  : "Можно выбрать несколько вариантов."}
              </p>
            )}
            <QuizOptions
              key={`${field}:${criteria}`}
              field={field}
              options={options}
              initial={
                criteria.has(field)
                  ? criteria.getAll(field)
                  : field === "interest"
                    ? []
                    : ["any"]
              }
            />
            <button
              className="primary-action quiz-continue"
              type="submit"
              data-press-transition
            >
              {next !== "result"
                ? en
                  ? "Continue"
                  : "Далее"
                : kind === "places"
                  ? en
                    ? "Show places"
                    : "Показать места"
                  : en
                    ? "Show route"
                    : "Показать маршрут"}
            </button>
          </form>
        )}
      </div>
    </Shell>
  );
}
