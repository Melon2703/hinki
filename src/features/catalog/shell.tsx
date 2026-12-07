import { FlowerArtwork } from "@/components/brand-artwork";
import type { ReactNode } from "react";

export function Flower({ clipped = false }: { clipped?: boolean }) {
  return (
    <div
      className={clipped ? "flower-clip" : "flower-layer"}
      aria-hidden="true"
    >
      <div className="flower">
        <FlowerArtwork />
      </div>
    </div>
  );
}

export function Shell({
  children,
  detail = false,
  quizLayout = false,
}: {
  children: ReactNode;
  detail?: boolean;
  quizLayout?: boolean;
}) {
  return (
    <div
      className={
        detail
          ? "shell detail-shell"
          : quizLayout
            ? "shell quiz-shell"
            : "shell"
      }
    >
      <main>{children}</main>
    </div>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <span className="sr-only">mimi</span>
    </span>
  );
}

export function Heading({
  title,
  variant = "section",
  actions,
  actionPosition = "title",
}: {
  title: ReactNode;
  variant?: "section" | "detail" | "editorial" | "result";
  actions?: ReactNode;
  actionPosition?: "title" | "brand";
}) {
  return (
    <header
      className={`screen-heading screen-heading--${variant}${actions ? ` screen-heading--action screen-heading--${actionPosition}-action` : ""}`}
    >
      <Wordmark />
      <h1>{title}</h1>
      {actions && <div className="screen-heading-actions">{actions}</div>}
    </header>
  );
}
