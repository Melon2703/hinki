"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { PressLink } from "@/components/press-feedback";
import type { Locale, Place } from "@/features/catalog/mock-catalog";
import { collectionCopy } from "./collection-copy";
import { RemoveAction } from "./remove-action";
import { PlaceRowCopy } from "./place-row-copy";

type Reorder = {
  from: number;
  to: number;
  revision: number;
  rows: { element: HTMLElement; top: number; height: number }[];
  handle: HTMLButtonElement;
  pointer?: {
    id: number;
    startY: number;
    startScroll: number;
    y: number;
    frame?: number;
  };
};

function clearReorder(move: Reorder) {
  const { pointer, handle } = move;
  if (pointer) {
    if (pointer.frame !== undefined) cancelAnimationFrame(pointer.frame);
    if (handle.hasPointerCapture(pointer.id))
      handle.releasePointerCapture(pointer.id);
  }
  handle.setAttribute("aria-pressed", "false");
  move.rows[move.from].element.removeAttribute("data-lifted");
  for (const { element } of move.rows)
    element.style.removeProperty("translate");
}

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
  const list = useRef<HTMLOListElement>(null);
  const reorder = useRef<Reorder | null>(null);
  const [position, setPosition] = useState("");
  const t = collectionCopy[locale];

  function start(handle: HTMLButtonElement, from: number) {
    if (reorder.current || !list.current) return;
    const rows = Array.from(list.current.children, (node) => {
      const element = node as HTMLElement;
      return { element, top: element.offsetTop, height: element.offsetHeight };
    });
    const move: Reorder = { from, to: from, revision, rows, handle };
    reorder.current = move;
    rows[from].element.dataset.lifted = "true";
    handle.setAttribute("aria-pressed", "true");
    announce(move);
    return move;
  }

  function announce({ from, to }: Reorder) {
    const title = members[from].title[locale];
    setPosition(
      locale === "en"
        ? `${title}, position ${to + 1} of ${members.length}`
        : `${title}, позиция ${to + 1} из ${members.length}`,
    );
  }

  function setDestination(move: Reorder, to: number) {
    if (to === move.to) return;
    move.to = to;
    const { from, rows } = move;
    const gap = rows[1].top - rows[0].top - rows[0].height;
    const footprint = rows[from].height + gap;
    rows.forEach(({ element }, index) => {
      if (index === from) return;
      const shift =
        index > from && index <= to
          ? -footprint
          : index >= to && index < from
            ? footprint
            : 0;
      element.style.translate = shift ? `0 ${shift}px` : "";
    });
    announce(move);
  }

  function finish(save: boolean) {
    const move = reorder.current;
    if (!move) return;
    reorder.current = null;
    clearReorder(move);
    if (!save || move.to === move.from) return;

    const ids = members.map(({ id }) => id);
    const [id] = ids.splice(move.from, 1);
    ids.splice(move.to, 0, id);
    onDrop(ids, move.revision);
    if (!move.pointer)
      requestAnimationFrame(() => move.handle.focus({ preventScroll: true }));
  }

  function updatePointer(move: Reorder) {
    const pointer = move.pointer;
    if (!pointer) return;
    const { rows, from } = move;
    const origin = rows[from];
    const distance =
      pointer.y - pointer.startY + window.scrollY - pointer.startScroll;
    const center = origin.top + origin.height / 2 + distance;
    const to = rows.reduce((next, row, index) => {
      const midpoint = row.top + row.height / 2;
      if (index < from && center <= midpoint) return Math.min(next, index);
      if (index > from && center >= midpoint) return Math.max(next, index);
      return next;
    }, from);
    origin.element.style.translate = `0 ${distance}px`;
    setDestination(move, to);
  }

  function scrollAtEdge(move: Reorder) {
    const pointer = move.pointer;
    if (!pointer || reorder.current !== move) return;
    pointer.frame = undefined;
    const bottom = window.innerHeight - 100;
    const distance =
      pointer.y < 48
        ? Math.max(-16, (pointer.y - 48) / 4)
        : Math.min(16, Math.max(0, (pointer.y - bottom) / 4));
    if (Math.abs(distance) < 1) return;

    const before = window.scrollY;
    window.scrollBy(0, distance);
    if (window.scrollY === before) return;
    updatePointer(move);
    pointer.frame = requestAnimationFrame(() => scrollAtEdge(move));
  }

  function pointerDown(event: PointerEvent<HTMLButtonElement>, from: number) {
    if (!event.isPrimary || event.button !== 0 || reorder.current) return;
    const handle = event.currentTarget;
    const move = start(handle, from);
    if (!move) return;
    handle.setPointerCapture(event.pointerId);
    move.pointer = {
      id: event.pointerId,
      startY: event.clientY,
      startScroll: window.scrollY,
      y: event.clientY,
    };
  }

  function pointerMove(event: PointerEvent<HTMLButtonElement>) {
    const move = reorder.current;
    const pointer = move?.pointer;
    if (!move || !pointer || pointer.id !== event.pointerId) return;
    pointer.y = event.clientY;
    updatePointer(move);
    if (
      pointer.frame === undefined &&
      (pointer.y < 48 || pointer.y > window.innerHeight - 100)
    )
      pointer.frame = requestAnimationFrame(() => scrollAtEdge(move));
  }

  function finishPointer(
    event: PointerEvent<HTMLButtonElement>,
    save: boolean,
  ) {
    if (reorder.current?.pointer?.id === event.pointerId) finish(save);
  }

  function toggleKeyboard(handle: HTMLButtonElement, index: number) {
    if (!reorder.current) start(handle, index);
    else if (reorder.current.handle === handle && !reorder.current.pointer)
      finish(true);
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const move = reorder.current;
    if (move?.handle !== event.currentTarget) return;
    if (event.key === "Escape") {
      event.preventDefault();
      finish(false);
    } else if (
      !move.pointer &&
      (event.key === "ArrowUp" || event.key === "ArrowDown")
    ) {
      event.preventDefault();
      const { from, rows } = move;
      const to = Math.max(
        0,
        Math.min(rows.length - 1, move.to + (event.key === "ArrowUp" ? -1 : 1)),
      );
      setDestination(move, to);
      const end = rows[to];
      const origin = rows[from];
      const offset =
        end.top - origin.top + (to > from ? end.height - origin.height : 0);
      origin.element.style.translate = `0 ${offset}px`;
      move.handle.scrollIntoView({ block: "nearest" });
    }
  }

  useEffect(() => {
    function cancel() {
      const move = reorder.current;
      reorder.current = null;
      if (move) clearReorder(move);
    }
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      cancel();
    };
  }, [revision]);

  return (
    <>
      {members.length > 1 && (
        <p id="reorder-instructions" className="sr-only">
          {t.keyboard}
        </p>
      )}
      <ol ref={list} className="catalog-list collection-order">
        {members.map((place, index) => (
          <li className="saved-row" data-place-id={place.id} key={place.id}>
            {members.length > 1 && (
              <button
                type="button"
                className="reorder-handle"
                aria-label={`${t.reorder}: ${place.title[locale]}`}
                aria-describedby="reorder-instructions"
                aria-pressed="false"
                onPointerDown={(event) => pointerDown(event, index)}
                onPointerMove={pointerMove}
                onPointerUp={(event) => finishPointer(event, true)}
                onPointerCancel={(event) => finishPointer(event, false)}
                onLostPointerCapture={(event) => finishPointer(event, false)}
                onClick={(event) => {
                  if (event.detail === 0)
                    toggleKeyboard(event.currentTarget, index);
                }}
                onKeyDown={keyDown}
                onBlur={(event) => {
                  const move = reorder.current;
                  if (move?.handle === event.currentTarget && !move.pointer)
                    finish(false);
                }}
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
              </button>
            )}
            <PressLink
              draggable={false}
              href={`/${locale}/places/${place.id}?from=collection&collection=${encodeURIComponent(collectionId)}`}
            >
              <PlaceRowCopy place={place} locale={locale} />
            </PressLink>
            <RemoveAction
              label={`${t.removePlace}: ${place.title[locale]}`}
              onClick={() => onRemove(place.id)}
            />
          </li>
        ))}
      </ol>
      <p className="sr-only" role="status">
        {position}
      </p>
    </>
  );
}
