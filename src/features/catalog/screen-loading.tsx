"use client";

import { LoadingRows } from "@/components/loading-rows";
import { usePathname } from "next/navigation";
import { catalogLocale, labels } from "./mock-catalog";
import { Heading, Shell, Wordmark } from "./presentation";

export function ScreenLoading({
  screen,
}: {
  screen: "quiz" | "saved" | "place" | "route";
}) {
  const locale = catalogLocale(usePathname().split("/")[1]);
  if (screen === "place")
    return (
      <Shell detail>
        <div className="place-hero skeleton" aria-busy="true" />
        <div className="place-sheet">
          <div className="sheet-content">
            <div className="skeleton skeleton-title" />
            <LoadingRows />
          </div>
        </div>
      </Shell>
    );

  if (screen === "route")
    return (
      <Shell>
        <header className="screen-heading">
          <Wordmark />
          <div className="skeleton skeleton-title" />
        </header>
        <div className="skeleton skeleton-route" aria-busy="true" />
      </Shell>
    );

  return (
    <Shell quizLayout={screen === "quiz"}>
      <Heading title={labels[locale][screen]} />
      <LoadingRows />
    </Shell>
  );
}
