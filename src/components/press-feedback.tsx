"use client";

import Link from "next/link";
import { navigateOffline } from "@/features/pwa/offline-navigation";
import { useRouter } from "next/navigation";
import { useRef, type ComponentProps, type ReactNode } from "react";

function press(control: HTMLElement) {
  const visual = control.querySelector(":scope > .press-visual");
  if (!visual || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const bookmark = control.nextElementSibling?.querySelector<HTMLElement>(
    ":scope.card-bookmark .state-artwork",
  );
  if (bookmark) {
    // The icon follows the card center, while its own button stays put.
    const card = visual.getBoundingClientRect();
    const icon = bookmark.getBoundingClientRect();
    bookmark.style.transformOrigin = `${card.left + card.width / 2 - icon.left}px ${card.top + card.height / 2 - icon.top}px`;
  }

  visual.classList.add("is-pressing");
  const animation = visual.getAnimations()[0];
  if (!animation) {
    visual.classList.remove("is-pressing");
    return;
  }

  animation.currentTime = 0;
  const clear = () => visual.classList.remove("is-pressing");
  void animation.finished.then(clear, clear);
  return animation.finished;
}

// A newer link activation supersedes an ordinary link still playing feedback.
let navigationIntent = 0;

export function supersedePressNavigation() {
  return ++navigationIntent;
}

export function navigateAfterPress(control: HTMLElement, navigate: () => void) {
  const intent = supersedePressNavigation();
  const origin = location.href;
  const visual = control.querySelector(":scope > .is-pressing");
  const finished = visual?.getAnimations()[0]?.finished ?? press(control);
  const commit = () => {
    if (
      intent === navigationIntent &&
      control.isConnected &&
      location.href === origin
    )
      navigate();
  };
  if (finished) void finished.then(commit, () => {});
  else commit();
}

type ButtonProps = Omit<ComponentProps<"button">, "onClick"> & {
  onAction?: () => void;
};

export function PressButton({
  onAction,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      onClick={(event) => {
        if (event.defaultPrevented) return;
        press(event.currentTarget);
        onAction?.();
      }}
    >
      <span className="press-visual">{children}</span>
    </button>
  );
}

type LinkProps = Omit<
  ComponentProps<typeof Link>,
  "href" | "onNavigate" | "ref"
> & {
  href: string;
  local?: boolean;
  onAction?: () => void;
};

export function PressLink({
  href,
  local,
  onAction,
  children,
  replace,
  scroll,
  ...props
}: LinkProps) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const router = useRouter();

  return (
    <Link
      {...props}
      ref={anchor}
      href={href}
      prefetch={local ? false : undefined}
      replace={replace}
      scroll={scroll}
      onNavigate={(event) => {
        const control = anchor.current;
        if (!control) return;
        event.preventDefault();
        if (control.querySelector(":scope > .is-pressing")) return;

        const destination = control.href;
        navigateAfterPress(control, () => {
          if (control.href !== destination) return;
          if (onAction) onAction();
          else if (local) {
            if (location.href === destination) return;
            window.history.pushState(null, "", href);
            if (scroll !== false) window.scrollTo(0, 0);
          } else if (!navigateOffline(href, replace)) {
            if (replace) router.replace(href, { scroll });
            else router.push(href, { scroll });
          }
        });
      }}
    >
      <div className="press-visual">{children}</div>
    </Link>
  );
}

export function PressAnchor({
  children,
  ...props
}: Omit<ComponentProps<"a">, "onClick">) {
  return (
    <a
      {...props}
      onClick={(event) => {
        if (!event.defaultPrevented) press(event.currentTarget);
      }}
    >
      <span className="press-visual">{children}</span>
    </a>
  );
}

export function PressChoice({
  input,
  children,
}: {
  input: ComponentProps<"input">;
  children: ReactNode;
}) {
  return (
    <label className="quiz-option">
      <input
        {...input}
        onClick={(event) => {
          if (!event.defaultPrevented && event.currentTarget.parentElement)
            press(event.currentTarget.parentElement);
        }}
      />
      <span className="press-visual">{children}</span>
    </label>
  );
}
