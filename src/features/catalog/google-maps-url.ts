export type GoogleMapsTarget = Readonly<{
  query: string;
  placeId?: string;
}>;

export function googleMapsUrl(target: GoogleMapsTarget): string | null {
  const query = target.query.trim();
  if (!query) return null;

  const params = new URLSearchParams({ api: "1", query });
  const placeId = target.placeId?.trim();
  if (placeId) params.set("query_place_id", placeId);
  return `https://www.google.com/maps/search/?${params}`;
}
