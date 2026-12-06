"use client";

import { useState } from "react";
import { PressButton, PressChoice } from "@/components/press-feedback";
import { QuizIcon } from "./quiz-icon";

export function QuizOptions({
  field,
  options,
  initial,
  submitLabel,
}: {
  field: "kind" | "region" | "minutes" | "interest";
  options: { key: string; label: string; icon: string }[];
  initial: string[];
  submitLabel: string;
}) {
  const [selected, setSelected] = useState(initial);
  const multiple = field === "interest";
  return (
    <>
      <fieldset className="quiz-options" aria-labelledby="quiz-question">
        {options.map(({ key, label, icon }) => (
          <PressChoice
            key={key}
            input={{
              className: "sr-only",
              type: multiple ? "checkbox" : "radio",
              name: field,
              required: field === "kind",
              value: key,
              checked: selected.includes(key),
              onChange: (event) => {
                const checked = event.target.checked;
                setSelected((current) => {
                  if (!multiple || key === "any") return checked ? [key] : [];
                  if (!checked) return current.filter((value) => value !== key);
                  return [...current.filter((value) => value !== "any"), key];
                });
              },
            }}
          >
            <QuizIcon name={icon} />
            {label}
          </PressChoice>
        ))}
      </fieldset>
      <PressButton
        className="primary-action"
        type="submit"
        disabled={field === "kind" && selected.length === 0}
      >
        {submitLabel}
      </PressButton>
    </>
  );
}
