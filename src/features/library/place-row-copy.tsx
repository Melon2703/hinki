import Image from "next/image";
import { terrainPhotos } from "@/features/catalog/photos";
import {
  labels,
  placeKind,
  type Locale,
  type Place,
} from "@/features/catalog/mock-catalog";

export function PlaceRowCopy({
  place,
  locale,
  title = place.title[locale],
  photoTerrain = place.editorial ? null : place.terrain,
  facts = `${placeKind(place, locale)} · ${place.minutes} ${labels[locale].minute}`,
}: {
  place: Place;
  locale: Locale;
  title?: string;
  photoTerrain?: Place["terrain"] | null;
  facts?: string;
}) {
  return (
    <>
      {!photoTerrain ? (
        <span className="place-row-photo" aria-hidden="true" />
      ) : (
        <Image
          className="place-row-photo"
          src={terrainPhotos[photoTerrain]}
          sizes="76px"
          width={76}
          height={70}
          alt=""
          draggable={false}
        />
      )}
      <span className="place-row-copy">
        {title}
        <small>{facts}</small>
      </span>
    </>
  );
}
