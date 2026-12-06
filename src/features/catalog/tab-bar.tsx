"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Art } from "@/components/art";
import { PressLink } from "@/components/press-feedback";
import { QuizIcon } from "@/features/quiz/quiz-icon";

const sections = ["home", "routes", "places", "quiz", "saved"] as const;
export type Section = (typeof sections)[number];

type TabProps = { locale: string; labels: Record<Section, string> };

function sectionFor(pathname: string, query?: URLSearchParams): Section {
  const [, , section, detail] = pathname.split("/");
  if (detail && (section === "places" || section === "routes")) {
    const from = query?.get("from");
    if (from === "saved" || from === "saved-route" || from === "collection")
      return "saved";
    if (section === "places" && query?.has("route")) return "routes";
  }
  if (!section) return "home";
  return sections.find((candidate) => candidate === section) ?? "places";
}

function RoutedTabBar(props: TabProps) {
  const pathname = usePathname();
  const query = useSearchParams();
  return <TabBarView {...props} active={sectionFor(pathname, query)} />;
}

export function TabBar(props: TabProps) {
  const pathname = usePathname();
  return (
    <Suspense
      fallback={<TabBarView {...props} active={sectionFor(pathname)} />}
    >
      <RoutedTabBar {...props} />
    </Suspense>
  );
}

function TabBarView({
  active,
  locale,
  labels,
}: TabProps & { active: Section }) {
  const [selection, setSelection] = useState<{
    current: Section;
    previous?: Section;
  }>({ current: active });
  const changed = active !== selection.current;
  const previous = changed ? selection.current : selection.previous;
  if (changed) setSelection({ current: active, previous });

  return (
    <>
      <span className="navigation-cutoff" aria-hidden="true" />
      <nav className="capsule" aria-label={labels.home}>
        {sections.map((section) => (
          <PressLink
            key={section}
            mode="nav"
            href={`/${locale}${section === "home" ? "" : "/" + section}`}
            aria-label={labels[section]}
            aria-current={active === section ? "page" : undefined}
            data-nav-exiting={
              (previous === section && active !== section) || undefined
            }
          >
            <span className="nav-artwork" aria-hidden="true">
              <span className="nav-artwork-idle">
                {section === "quiz" ? (
                  <QuizIcon name="compass" />
                ) : (
                  <Art name={section} width={24} height={24} />
                )}
              </span>
              {(active === section || previous === section) && (
                <span className="nav-artwork-selected">
                  {section === "quiz" ? (
                    <QuizIcon name="compass" active />
                  ) : (
                    <Art name={`${section}-active`} width={48} height={48} />
                  )}
                </span>
              )}
            </span>
          </PressLink>
        ))}
      </nav>
      <span className="home-indicator" aria-hidden="true" />
    </>
  );
}
