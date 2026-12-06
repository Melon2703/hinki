"use client";

import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import { useRef } from "react";
import { PressLink } from "@/components/press-feedback";
import type { Locale, Place } from "@/features/catalog/mock-catalog";
import { collectionCopy } from "./collection-copy";
import { RemoveAction } from "./remove-action";
import { PlaceRowCopy } from "./place-row-copy";

export function OrderedPlaces({
  members,
  locale,
  revision,
  onDrop,
  collectionId,
  onRemove,
}: {
  members: Place[];
  locale: Locale;
  revision: number;
  onDrop: (ids: string[], revision: number) => void;
  collectionId: string;
  onRemove: (id: string) => void;
}) {
  const drag = useRef<{ ids: string[]; revision: number } | null>(null);
  const t = collectionCopy[locale];

  function finish({ reason, source, destination }: DropResult) {
    const started = drag.current;
    drag.current = null;
    if (
      !started ||
      reason !== "DROP" ||
      !destination ||
      source.index === destination.index
    )
      return;

    const ids = [...started.ids];
    const [id] = ids.splice(source.index, 1);
    ids.splice(destination.index, 0, id);
    onDrop(ids, started.revision);
  }

  return (
    <DragDropContext
      dragHandleUsageInstructions={t.keyboard}
      onBeforeCapture={() => {
        drag.current = { ids: members.map(({ id }) => id), revision };
      }}
      onDragEnd={finish}
    >
      <Droppable droppableId={collectionId}>
        {(list) => (
          <ol
            ref={list.innerRef}
            {...list.droppableProps}
            className="catalog-list collection-order"
          >
            {members.map((place, index) => (
              <Draggable
                key={place.id}
                draggableId={place.id}
                index={index}
                isDragDisabled={members.length < 2}
              >
                {(row, state) => (
                  <li
                    ref={row.innerRef}
                    {...row.draggableProps}
                    className="saved-row"
                    data-place-id={place.id}
                    data-dragging={state.isDragging || undefined}
                  >
                    {row.dragHandleProps && (
                      <span
                        {...row.dragHandleProps}
                        className="reorder-handle"
                        aria-label={`${t.reorder}: ${place.title[locale]}`}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M5.5 4h.01m5 0h.01M5.5 8h.01m5 0h.01M5.5 12h.01m5 0h.01"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    )}
                    <PressLink
                      className="library-row-main"
                      draggable={false}
                      href={`/${locale}/places/${place.id}?from=collection&collection=${encodeURIComponent(collectionId)}&action=edit`}
                    >
                      <PlaceRowCopy place={place} locale={locale} />
                    </PressLink>
                    <div className="saved-mark-actions">
                      <RemoveAction
                        label={`${t.removePlace}: ${place.title[locale]}`}
                        onClick={() => onRemove(place.id)}
                      />
                    </div>
                  </li>
                )}
              </Draggable>
            ))}
            {list.placeholder}
          </ol>
        )}
      </Droppable>
    </DragDropContext>
  );
}
