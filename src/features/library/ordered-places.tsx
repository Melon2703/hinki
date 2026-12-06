"use client";

import { PressLink } from "@/components/press-feedback";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { flushSync } from "react-dom";
import type { Locale, Place } from "@/features/catalog/mock-catalog";
import { collectionCopy } from "./collection-copy";
import { RemoveAction } from "./remove-action";
import { PlaceRowCopy } from "./place-row-copy";

type Move = { from: number; to: number; revision: number };
type Gesture = {
  move: Move;
  id: number;
  y: number;
  startY: number;
  startScroll: number;
  mode: "waiting" | "scrolling" | "dragging";
  timer?: number;
  frame?: number;
  touch: boolean;
};

function movedIds(members: Place[], move: Move) {
  const ids = members.map((place) => place.id);
  const [id] = ids.splice(move.from, 1);
  ids.splice(move.to, 0, id);
  return ids;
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
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const dropMotion = useRef<Animation | null>(null);
  const t = collectionCopy[locale];
  const [preview, setPreview] = useState<(Move & { shifts: number[] }) | null>(
    null,
  );
  const [position, setPosition] = useState("");
  const sortable = members.length > 1;

  useEffect(
    () => () => {
      window.clearTimeout(gesture.current?.timer);
      if (gesture.current?.frame !== undefined)
        window.cancelAnimationFrame(gesture.current.frame);
    },
    [],
  );

  function showMove(move: Move, rows: HTMLElement[], distance?: number) {
    const { from, to } = move;
    const shifts = rows.map((row, index) => {
      if (index === from && distance !== undefined) return distance;
      const next =
        index === from
          ? to
          : index > from && index <= to
            ? index - 1
            : index < from && index >= to
              ? index + 1
              : index;
      return rows[next].offsetTop - row.offsetTop;
    });
    setPreview({ ...move, shifts });
  }

  function setTarget(current: Gesture) {
    const rows = Array.from(list.current?.children ?? []) as HTMLElement[];
    const { from } = current.move;
    const row = rows[from];
    if (!row) return;
    const distance =
      current.y - current.startY + window.scrollY - current.startScroll;
    // Compare layout positions so the animated rows cannot move the drop target.
    const center = row.offsetTop + row.offsetHeight / 2 + distance;
    current.move.to = rows.reduce((to, entry, index) => {
      const midpoint = entry.offsetTop + entry.offsetHeight / 2;
      if (index < from && center <= midpoint) return Math.min(to, index);
      if (index > from && center >= midpoint) return Math.max(to, index);
      return to;
    }, from);
    showMove(current.move, rows, distance);
  }

  function startDrag(current: Gesture) {
    current.mode = "dragging";
    suppressClick.current = true;
    const scroll = () => {
      if (gesture.current !== current) return;
      const bottom = window.innerHeight - 100;
      const amount =
        current.y > bottom
          ? Math.min(16, (current.y - bottom) / 4)
          : current.y < 56
            ? -Math.min(16, (56 - current.y) / 4)
            : 0;
      if (amount) {
        window.scrollBy(0, amount);
        setTarget(current);
      }
      current.frame = window.requestAnimationFrame(scroll);
    };
    setTarget(current);
    current.frame = window.requestAnimationFrame(scroll);
  }

  function pointerDown(event: PointerEvent<HTMLLIElement>, index: number) {
    suppressClick.current = false;
    if (
      !sortable ||
      !event.isPrimary ||
      event.button !== 0 ||
      gesture.current ||
      (event.target instanceof Element && event.target.closest("button"))
    )
      return;
    dropMotion.current?.cancel();
    setPreview(null);
    const current: Gesture = {
      move: { from: index, to: index, revision },
      id: event.pointerId,
      y: event.clientY,
      startY: event.clientY,
      startScroll: window.scrollY,
      mode: "waiting",
      touch: event.pointerType === "touch",
    };
    gesture.current = current;

    if (current.touch)
      current.timer = window.setTimeout(() => startDrag(current), 220);
  }

  function pointerMove(event: PointerEvent<HTMLOListElement>) {
    const current = gesture.current;
    if (!current || event.pointerId !== current.id) return;
    const previous = current.y;
    current.y = event.clientY;
    if (
      current.mode === "waiting" &&
      Math.abs(current.y - current.startY) > 6
    ) {
      if (current.touch) {
        window.clearTimeout(current.timer);
        current.mode = "scrolling";
        suppressClick.current = true;
      } else {
        startDrag(current);
      }
    }
    if (current.mode === "scrolling") window.scrollBy(0, previous - current.y);
    if (
      !current.touch &&
      current.mode !== "waiting" &&
      !event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (current.mode === "dragging") setTarget(current);
  }

  function finish(event: PointerEvent<HTMLOListElement>, save: boolean) {
    const current = gesture.current;
    if (!current || event.pointerId !== current.id) return;
    gesture.current = null;
    window.clearTimeout(current.timer);
    if (current.frame !== undefined) window.cancelAnimationFrame(current.frame);
    if (current.mode !== "dragging") return;
    const row = list.current?.children[current.move.from];
    const start = row?.getBoundingClientRect().top;
    // Drop the lifted row into its new slot without moving the other rows again.
    flushSync(() => {
      setPreview(null);
      if (save) commit(current.move);
    });
    if (
      save &&
      row &&
      start !== undefined &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const offset = start - row.getBoundingClientRect().top;
      if (Math.abs(offset) < 0.5) return;
      const style = getComputedStyle(row);
      dropMotion.current = row.animate(
        [
          { transform: `translateY(${offset}px)` },
          { transform: "translateY(0)" },
        ],
        {
          duration: Number.parseFloat(
            style.getPropertyValue("--motion-duration-240"),
          ),
          easing: style.getPropertyValue("--motion-easing-settle").trim(),
        },
      );
    }
  }

  function announce(move: Move) {
    const name = members[move.from].title[locale];
    setPosition(
      locale === "en"
        ? `${name}, position ${move.to + 1} of ${members.length}`
        : `${name}, позиция ${move.to + 1} из ${members.length}`,
    );
  }

  function commit(move: Move) {
    if (move.from !== move.to) {
      onDrop(movedIds(members, move), move.revision);
      announce(move);
    }
  }

  function keyDown(event: KeyboardEvent<HTMLLIElement>, from: number) {
    if (event.target !== event.currentTarget) return;
    if (!sortable || gesture.current) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (preview?.from === from) {
        commit(preview);
        setPreview(null);
        const row = event.currentTarget;
        window.requestAnimationFrame(() => row.focus({ preventScroll: true }));
      } else {
        const move = { from, to: from, revision };
        showMove(
          move,
          Array.from(list.current?.children ?? []) as HTMLElement[],
        );
        announce(move);
      }
    } else if (
      preview?.from === from &&
      (event.key === "ArrowUp" || event.key === "ArrowDown")
    ) {
      event.preventDefault();
      const to = Math.max(
        0,
        Math.min(
          members.length - 1,
          preview.to + (event.key === "ArrowDown" ? 1 : -1),
        ),
      );
      const move = { ...preview, to };
      showMove(move, Array.from(list.current?.children ?? []) as HTMLElement[]);
      announce(move);
    } else if (event.key === "Escape" && preview) {
      setPreview(null);
    }
  }

  return (
    <>
      <p id="reorder-instructions" className="sr-only">
        {collectionCopy[locale].keyboard}
      </p>
      <ol
        ref={list}
        className="catalog-list collection-order"
        data-sortable={sortable}
        data-shifting={preview !== null || undefined}
        onPointerMove={pointerMove}
        onPointerUp={(event) => finish(event, true)}
        onPointerCancel={(event) => finish(event, false)}
        onLostPointerCapture={(event) => finish(event, false)}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId))
            finish(event, false);
        }}
        onClickCapture={(event) => {
          if (suppressClick.current && event.detail !== 0) {
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }
        }}
      >
        {members.map((place, index) => {
          const shift = preview?.shifts[index];
          return (
            <li
              className="saved-row"
              data-place-id={place.id}
              key={place.id}
              tabIndex={sortable ? 0 : undefined}
              aria-describedby={sortable ? "reorder-instructions" : undefined}
              data-lifted={preview?.from === index || undefined}
              style={
                shift ? { transform: `translateY(${shift}px)` } : undefined
              }
              onPointerDown={(event) => pointerDown(event, index)}
              onKeyDown={(event) => keyDown(event, index)}
              onBlur={() => {
                if (!gesture.current) setPreview(null);
              }}
            >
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
          );
        })}
      </ol>
      <p className="sr-only" role="status">
        {position}
      </p>
    </>
  );
}
