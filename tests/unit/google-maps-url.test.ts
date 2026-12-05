import assert from "node:assert/strict";
import test from "node:test";
import { googleMapsUrl } from "../../src/features/catalog/google-maps-url.ts";

test("a location opens on Google Maps with its query and optional place ID", () => {
  const href = googleMapsUrl({
    query: " ვარძია & Khertvisi, Georgia ",
    placeId: " editorial-place-id ",
  });
  assert.ok(href);
  const url = new URL(href);
  assert.equal(url.origin, "https://www.google.com");
  assert.equal(url.pathname, "/maps/search/");
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    api: "1",
    query: "ვარძია & Khertvisi, Georgia",
    query_place_id: "editorial-place-id",
  });
});

test("a blank map target is hidden and a missing place ID allows a named search", () => {
  assert.equal(googleMapsUrl({ query: " ", placeId: "standalone-id" }), null);
  assert.equal(
    googleMapsUrl({ query: "Rabati Castle, Georgia" }),
    "https://www.google.com/maps/search/?api=1&query=Rabati+Castle%2C+Georgia",
  );
});
