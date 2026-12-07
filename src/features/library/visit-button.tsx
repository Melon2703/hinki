"use client";

import { PressButton } from "@/components/press-feedback";

import { useState } from "react";
import { Art } from "@/components/art";
import { labels, type Locale } from "@/features/catalog/mock-catalog";
import { libraryMarks, useLibraryMark } from "./library-marks";

export function VisitButton({
  id,
  locale,
  title,
  compact = false,
}: {
  id: string;
  locale: Locale;
  title?: string;
  compact?: boolean;
}) {
  const visited = useLibraryMark("visited", id);
  const [failed, setFailed] = useState(false);
  const label = locale === "en" ? "Visited" : "Посещено";
  return (
    <span className="bookmark-control">
      <PressButton
        type="button"
        className={`round-action visit-button${compact ? " library-icon-action" : ""}`}
        aria-label={title ? `${label}: ${title}` : label}
        aria-pressed={visited}
        data-mark-pending={visited === undefined || undefined}
        disabled={visited === undefined}
        onAction={() => {
          try {
            libraryMarks.visited.toggle(id);
            setFailed(false);
          } catch {
            setFailed(true);
          }
        }}
      >
        <span className="state-artwork">
          <span data-state-artwork="idle">
            <Art
              name="success"
              width={compact ? 16 : 24}
              height={compact ? 16 : 24}
            />
          </span>
          <span data-state-artwork="marked">
            <Art
              name="success-checked"
              width={compact ? 16 : 24}
              height={compact ? 16 : 24}
            />
          </span>
        </span>
      </PressButton>
      {failed && (
        <span className="save-error" role="alert">
          {labels[locale].storage}
        </span>
      )}
    </span>
  );
}
