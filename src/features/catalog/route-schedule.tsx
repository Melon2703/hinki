"use client";

import { PressButton, PressForm } from "@/components/press-feedback";

import { useId, useRef } from "react";
import { Art } from "@/components/art";
import type { Locale } from "./mock-catalog";

export type ScheduleItem = Readonly<{ id: string; at: string; label: string }>;

export function RouteSchedule({
  locale,
  items,
}: {
  locale: Locale;
  items: readonly ScheduleItem[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const heading = useId();
  const title = locale === "en" ? "Day schedule" : "Расписание дня";
  return (
    <>
      <PressButton
        ref={trigger}
        type="button"
        className="round-action schedule-trigger"
        wait
        aria-label={title}
        aria-haspopup="dialog"
        onAction={() => {
          dialog.current?.showModal();
          titleRef.current?.focus({ preventScroll: true });
        }}
      >
        <Art name="schedule" width={16} height={16} />
      </PressButton>
      <dialog
        className="route-schedule"
        ref={dialog}
        aria-labelledby={heading}
        onClose={() => trigger.current?.focus({ preventScroll: true })}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="route-schedule-content">
          <header>
            <h2 id={heading} ref={titleRef} tabIndex={-1}>
              {title}
            </h2>
            <PressForm method="dialog">
              <PressButton
                type="submit"
                className="round-action schedule-close"

                aria-label={
                  locale === "en" ? "Close schedule" : "Закрыть расписание"
                }
              >
                <Art name="close" width={16} height={16} />
              </PressButton>
            </PressForm>
          </header>
          <ol>
            {items.map(({ id, at, label }) => (
              <li key={id}>
                <time dateTime={at}>{at}</time>
                <span>{label}</span>
              </li>
            ))}
          </ol>
        </div>
      </dialog>
    </>
  );
}
