"use client";

import { useSearchParams } from "next/navigation";
import { PressLink, navigateAfterPress } from "@/components/press-feedback";
import {
  type Locale,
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
import { type MatchReason } from "@/features/quiz/match-quiz";
import {
  matchCatalogQuiz,
  quizInterests,
  quizMinutes,
  quizRegions,
} from "@/features/quiz/quiz-catalog";
import { QuizState } from "@/features/quiz/quiz-state";
import { QuizOptions } from "@/features/quiz/quiz-options";
import { quizStep, readQuiz } from "@/features/quiz/quiz-query";
import { notFound } from "next/navigation";

const regionalNames = {
  en: ["Quiet Plateau", "Willow Valley", "Tbilisi"],
  ru: ["Тихое плато", "Ивовая долина", "Тбилиси"],
};
const interestNames = {
  en: ["Views", "Nature", "Water", "Local culture"],
  ru: ["Виды", "Природа", "Вода", "Местная культура"],
};

function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return [
    hours ? `${hours} hr` : "",
    remainder || !hours ? `${remainder} min` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function explain(reason: MatchReason, en: boolean, kind: "place" | "route") {
  if (reason.criterion === "interests") {
    if (reason.matched.length) return null;
    return en
      ? "The catalog has no confirmed matches for your selected interests."
      : "В каталоге нет подтверждённых совпадений с вашими интересами.";
  }
  if (reason.status === "met") return null;
  if (reason.criterion === "time") {
    if (reason.minutes === null)
      return en
        ? "The duration is unconfirmed."
        : "Длительность не подтверждена.";
    return en
      ? `This ${kind} takes ${duration(reason.minutes)}, compared with your ${reason.limit % 60 === 0 ? `${reason.limit / 60}-hour` : `${reason.limit}-minute`} limit.`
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

export function QuizFlow({ locale }: { locale: Locale }) {
  const search = useSearchParams();
  const query = Object.fromEntries(
    [...new Set(search.keys())].map((name) => {
      const values = search.getAll(name);
      return [name, values.length === 1 ? values[0] : values];
    }),
  );

  return <QuizScreen locale={locale} query={query} />;
}

export function QuizScreen({
  locale,
  query = {},
  loading = false,
}: {
  locale: Locale;
  query?: Parameters<typeof readQuiz>[0];
  loading?: boolean;
}) {
  function go(href: string) {
    if (location.href !== new URL(href, location.href).href) {
      window.history.pushState(null, "", href);
      window.scrollTo(0, 0);
    }
  }

  const en = locale === "en";
  const t = labels[locale];
  const base = `/${locale}/quiz`;
  const run = readQuiz(query);
  const step =
    !run || query.step === "type"
      ? "type"
      : ["time", "interests", "result"].includes(String(query.step))
        ? query.step
        : "region";

  if (run && step === "result") {
    const { answers, criteria } = run;
    const edit = quizStep(base, criteria, "interests");
    const result = matchCatalogQuiz(answers);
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
          localBack
        />
      );
    }
    if (result.kind === "none") {
      const searchingRoutes = answers.resultType === "route";
      return (
        <QuizState
          locale={locale}
          title={
            searchingRoutes
              ? en
                ? "No routes available"
                : "Маршруты недоступны"
              : en
                ? "No places available"
                : "Места недоступны"
          }
          description={
            searchingRoutes
              ? en
                ? "You can edit your criteria or look for places instead"
                : "Можно изменить критерии или поискать места"
              : en
                ? "You can edit your criteria or look for a route instead"
                : "Можно изменить критерии или поискать маршрут"
          }
        >
          <PressLink className="primary-action" href={edit} local>
            {en ? "Edit criteria" : "Изменить критерии подбора"}
          </PressLink>
        </QuizState>
      );
    }

    const closest = result.fit === "closest";
    const placeIds = result.kind === "places" ? result.placeIds : [];
    const misses = result.reasons.some(
      (reason) => "status" in reason && reason.status !== "met",
    );
    const fitsRegionAndTime = ["region", "time"].every((key) =>
      result.reasons.some(
        (reason) =>
          reason.criterion === key &&
          "status" in reason &&
          reason.status === "met",
      ),
    );
    const explanation = [
      misses ? (en ? "No exact match." : "Точного совпадения нет.") : null,
      !misses && fitsRegionAndTime && result.kind === "places"
        ? en
          ? "This place fits your region and available time."
          : "Это место подходит по региону и времени."
        : null,
      ...result.reasons.map((reason) =>
        explain(reason, en, result.kind === "route" ? "route" : "place"),
      ),
    ]
      .filter(Boolean)
      .join(" ")
      .replace(/\.$/, "");
    return (
      <Shell quizLayout={closest}>
        <Heading
          variant={closest ? "result" : "section"}
          title={
            closest ? (en ? "Closest match" : "Ближайший вариант") : t.places
          }
          actionPosition="brand"
          actions={
            !closest && (
              <PressLink
                className="round-action"
                href={edit}
                local
                aria-label={en ? "Edit criteria" : "Изменить критерии подбора"}
              >
                <Art name="back" width={24} height={24} />
              </PressLink>
            )
          }
        />
        <div className="quiz-results">
          {closest && <p className="quiz-explanation">{explanation}</p>}
          <div
            className={
              result.kind === "places" && !closest
                ? "catalog-list place-list"
                : "catalog-list"
            }
          >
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
          {closest && (
            <PressLink className="primary-action" href={edit} local>
              {en ? "Edit criteria" : "Изменить критерии подбора"}
            </PressLink>
          )}
        </div>
      </Shell>
    );
  }

  const criteria = run?.criteria ?? new URLSearchParams();
  const kind = run?.answers.resultType;
  const next =
    step === "type"
      ? "region"
      : step === "region"
        ? "time"
        : step === "time"
          ? "interests"
          : "result";
  const previous =
    step === "interests" ? "time" : step === "time" ? "region" : "type";
  const back = quizStep(base, criteria, previous);
  const field =
    step === "type"
      ? "kind"
      : step === "region"
        ? "region"
        : step === "time"
          ? "minutes"
          : "interest";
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
    step === "type"
      ? [
          { key: "places", icon: "places", label: t.places },
          {
            key: "route",
            icon: "routes",
            label: en ? "An authored route" : "Авторский маршрут",
          },
        ]
      : step === "region"
        ? [
            ...quizRegions.flatMap((key, i) =>
              key === "tbilisi" && kind !== "route"
                ? []
                : [
                    {
                      key,
                      label: regionalNames[locale][i],
                      icon: i === 0 ? "elevation" : "map",
                    },
                  ],
            ),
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
                label:
                  minutes === 930
                    ? en
                      ? "Full day"
                      : "На весь день"
                    : en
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
                icon:
                  i === 0 ? "viewpoint" : key === "local-culture" ? "map" : key,
              })),
              {
                key: "any",
                label: en ? "No preference" : "Любые интересы",
                icon: "filter",
              },
            ];

  return (
    <Shell quizLayout>
      <Heading
        title={t.quiz}
        actions={
          step !== "type" && (
            <PressLink
              className="round-action"
              aria-label={t.back}
              href={back}
              local
            >
              <Art name="back" width={24} height={24} />
            </PressLink>
          )
        }
      />
      <div
        className="quiz-content"
        aria-busy={loading || undefined}
        inert={loading}
      >
        <p className="quiz-progress">
          {en ? `Question ${number} of 4` : `Вопрос ${number} из 4`}
        </p>
        <div className="quiz-message">
          <h2 id="quiz-question">{title}</h2>
          {step === "interests" && (
            <p className="quiz-instructions">
              {en
                ? "Choose any that apply"
                : "Можно выбрать несколько вариантов"}
            </p>
          )}
        </div>
        <form
          action={base}
          className="quiz-form"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            const nextQuery = new URLSearchParams();
            for (const [name, value] of data) {
              if (typeof value === "string") nextQuery.append(name, value);
            }
            const selectedKind = nextQuery.get("kind");
            if (selectedKind !== "places" && selectedKind !== "route") return;
            if (field === "kind" && selectedKind !== kind) {
              nextQuery.delete("region");
              nextQuery.delete("minutes");
            }

            const submitter = (event.nativeEvent as SubmitEvent).submitter;
            const advance = () => {
              if (field === "kind") {
                // Keep the committed answer in the history entry for question one.
                window.history.replaceState(
                  null,
                  "",
                  quizStep(base, nextQuery, "type"),
                );
              }
              go(`${base}?${nextQuery}`);
            };
            if (submitter instanceof HTMLElement)
              navigateAfterPress(submitter, advance);
            else advance();
          }}
        >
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
          <QuizOptions
            key={`${field}:${criteria}`}
            field={field}
            options={options}
            initial={
              criteria.has(field)
                ? criteria.getAll(field)
                : field === "interest" || field === "kind"
                  ? []
                  : ["any"]
            }
            submitLabel={
              next !== "result"
                ? en
                  ? "Continue"
                  : "Далее"
                : kind === "places"
                  ? en
                    ? "Show places"
                    : "Показать места"
                  : en
                    ? "Show route"
                    : "Показать маршрут"
            }
          />
        </form>
      </div>
    </Shell>
  );
}
