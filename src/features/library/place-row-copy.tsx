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
  facts = `${placeKind(place, locale)} · ${place.minutes} ${labels[locale].minute}`,
}: {
  place: Place;
  locale: Locale;
  title?: string;
  facts?: string;
}) {
  return (
    <>
      {place.editorial ? (
        <span className="place-row-photo" aria-hidden="true" />
      ) : (
        <Image
          className="place-row-photo"
          src={terrainPhotos[place.terrain]}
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
