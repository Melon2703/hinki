import { Art } from "@/components/art";
import type { Locale } from "@/features/catalog/mock-catalog";

export function VisitCompletion({ locale }: { locale: Locale }) {
  return (
    <span
      className="saved-route-complete"
      role="img"
      aria-label={locale === "en" ? "All places visited" : "Все места посещены"}
    >
      <Art name="success-checked" width={16} height={16} />
    </span>
  );
}
