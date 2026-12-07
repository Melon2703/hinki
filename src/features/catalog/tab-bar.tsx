"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useOptimistic, useTransition } from "react";
import { navigateOffline } from "@/features/pwa/offline-navigation";
import { Art } from "@/components/art";
import { supersedePressNavigation } from "@/components/press-feedback";

const sections = ["home", "routes", "places", "quiz", "saved"] as const;
type Section = (typeof sections)[number];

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
  const router = useRouter();
  const [selection, select] = useOptimistic(active);
  const [, startTransition] = useTransition();

  return (
    <>
      <span className="navigation-cutoff" aria-hidden="true" />
      <nav className="capsule" aria-label={labels.home}>
        {sections.map((section) => {
          const href = `/${locale}${section === "home" ? "" : "/" + section}`;
          return (
            <Link
              key={section}
              href={href}
              aria-label={labels[section]}
              aria-current={selection === section ? "page" : undefined}
              onNavigate={(event) => {
                event.preventDefault();
                supersedePressNavigation();
                if (navigateOffline(href)) return;
                startTransition(() => {
                  select(section);
                  router.push(href);
                });
              }}
            >
              <span className="nav-artwork" aria-hidden="true">
                <span className="nav-artwork-idle">
                  <Art
                    name={section === "quiz" ? "quiz-compass-idle" : section}
                    width={48}
                    height={48}
                    eager
                  />
                </span>
                <span className="nav-artwork-selected">
                  <Art
                    name={
                      section === "quiz" ? "quiz-compass" : `${section}-active`
                    }
                    width={48}
                    height={48}
                    eager
                  />
                </span>
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
