"use client";

import { useState } from "react";
import { QuizIcon } from "./quiz-icon";

export function QuizOptions({
  field,
  options,
  initial,
}: {
  field: "region" | "minutes" | "interest";
  options: { key: string; label: string; icon: string }[];
  initial: string[];
}) {
  const [selected, setSelected] = useState(initial);
  const multiple = field === "interest";
  return (
    <fieldset className="quiz-options" aria-labelledby="quiz-question">
      {options.map(({ key, label, icon }) => (
        <label className="quiz-option" key={key}>
          <input
            className="sr-only"
            data-press-feedback
            type={multiple ? "checkbox" : "radio"}
            name={field}
            value={key}
            checked={selected.includes(key)}
            onChange={(event) => {
              const checked = event.target.checked;
              setSelected((current) => {
                if (!multiple || key === "any") return checked ? [key] : [];
                if (!checked) return current.filter((value) => value !== key);
                return [...current.filter((value) => value !== "any"), key];
              });
            }}
          />
          <QuizIcon name={icon} />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
