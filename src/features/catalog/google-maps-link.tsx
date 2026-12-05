import type { Locale } from "./mock-catalog";
import { googleMapsUrl, type GoogleMapsTarget } from "./google-maps-url";

export function GoogleMapsLink({
  locale,
  target,
}: {
  locale: Locale;
  target?: GoogleMapsTarget;
}) {
  const href = target && googleMapsUrl(target);
  if (!href) return null;

  return (
    <a
      className="primary-action"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {locale === "en" ? "Open in Google Maps" : "Открыть в Google Maps"}
    </a>
  );
}
