"use client";

import { PressLink } from "@/components/press-feedback";

import { motionTiming } from "@/components/motion-timing";

import { useEffect, useRef } from "react";
import { VisitButton } from "@/features/library/visit-button";
import { Bookmark } from "@/features/library/bookmarks";
import { labels, type Locale } from "./mock-catalog";
import { Art } from "./presentation";

export function PlaceActions({
  back,
  id,
  locale,
  canMarkVisited,
}: {
  back: string;
  id: string;
  locale: Locale;
  canMarkVisited: boolean;
}) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controls = layer.current;
    const sheet = controls?.closest(".place-sheet");
    const buttons = controls?.querySelectorAll<HTMLElement>(
      ".place-back, .place-visit, .place-bookmark",
    );
    if (!controls || !sheet || !buttons?.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let docked = false;
    let animations: Animation[] = [];

    function update(animate: boolean) {
      if (!controls || !sheet || !buttons) return;
      const next = sheet.getBoundingClientRect().top <= (docked ? 96 : 84);
      if (next === docked) return;

      const shouldAnimate = animate && !reducedMotion.matches;
      const start = shouldAnimate
        ? Array.from(buttons, (button) => button.getBoundingClientRect())
        : [];
      animations.forEach((animation) => animation.cancel());
      docked = next;
      controls.toggleAttribute("data-docked", docked);

      animations = shouldAnimate
        ? Array.from(buttons, (button, index) => {
            const end = button.getBoundingClientRect();
            return button.animate(
              [
                {
                  transform: `translate(${start[index].x - end.x}px, ${start[index].y - end.y}px)`,
                },
                { transform: "none" },
              ],
              motionTiming("--motion-duration-240", "--motion-easing-settle"),
            );
          })
        : [];
    }

    const onScroll = () => update(true);
    const onResize = () => update(false);
    update(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      animations.forEach((animation) => animation.cancel());
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      className="place-actions"
      data-visit-enabled={canMarkVisited || undefined}
      ref={layer}
    >
      <PressLink
        className="round-action place-back"
        href={back}
        aria-label={labels[locale].back}
      >
        <Art name="back" width={24} height={24} />
      </PressLink>
      {canMarkVisited && (
        <div className="place-visit">
          <VisitButton id={id} locale={locale} />
        </div>
      )}
      <div className="place-bookmark">
        <Bookmark id={id} locale={locale} size="hero" />
      </div>
    </div>
  );
}
