"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";

type PressState = "started" | "pending" | "immediate";

function usePress() {
  const pending = useRef<(() => void) | null>(null);
  useLayoutEffect(() => () => pending.current?.(), []);

  return function play(control: HTMLElement, commit?: () => void): PressState {
    if (pending.current) return "pending";
    const visual = control.querySelector(":scope > .press-visual");
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (!visual || preference.matches || document.hidden) return "immediate";
    const origin = location.href;

    function cancel() {
      visual?.removeAttribute("data-press-animation");
      visual?.removeEventListener("animationstart", track);
      visual?.removeEventListener("animationend", finish);
      visual?.removeEventListener("animationcancel", interrupted);
      document.removeEventListener("visibilitychange", cancel);
      window.removeEventListener("popstate", cancel);
      window.removeEventListener("pagehide", cancel);
      preference.removeEventListener("change", onPreference);
      pending.current = null;
    }

    function onPreference() {
      if (preference.matches) cancel();
    }

    function ours(event: Event) {
      return (
        event.target === visual &&
        (event as AnimationEvent).animationName === "press-rebound"
      );
    }

    function track(event: Event) {
      if (!ours(event)) return;
      // The browser has already resolved the animation. Observe WAAPI cancellation
      // as well as CSS cancellation, which can differ for a paused animation.
      for (const animation of visual?.getAnimations() ?? []) {
        if (
          "animationName" in animation &&
          animation.animationName === "press-rebound"
        ) {
          void animation.finished.catch(() => {
            if (pending.current === cancel) cancel();
          });
        }
      }
    }

    function interrupted(event: Event) {
      if (ours(event)) cancel();
    }

    function finish(event: Event) {
      if (!ours(event)) return;
      cancel();
      if (
        !document.hidden &&
        control.isConnected &&
        !control.matches(":disabled") &&
        location.href === origin
      ) {
        commit?.();
      }
    }

    pending.current = cancel;
    visual.addEventListener("animationstart", track);
    visual.addEventListener("animationend", finish);
    visual.addEventListener("animationcancel", interrupted);
    document.addEventListener("visibilitychange", cancel);
    window.addEventListener("popstate", cancel);
    window.addEventListener("pagehide", cancel);
    preference.addEventListener("change", onPreference);
    visual.setAttribute("data-press-animation", "rebound");
    return "started";
  };
}

type ButtonProps = Omit<ComponentProps<"button">, "onClick" | "type"> & {
  onAction?: () => void;
  type?: "button" | "submit";
  wait?: boolean;
};

export function PressButton({
  onAction,
  type = "button",
  wait = false,
  children,
  ...props
}: ButtonProps) {
  const currentAction = useRef(onAction);
  useLayoutEffect(() => {
    currentAction.current = onAction;
  }, [onAction]);
  const play = usePress();
  return (
    <button
      {...props}
      type={type}
      onClick={
        type === "submit"
          ? undefined
          : (event) => {
              if (event.defaultPrevented) return;
              if (wait && onAction) {
                if (
                  play(event.currentTarget, () => currentAction.current?.()) ===
                  "immediate"
                )
                  onAction();
                return;
              }
              play(event.currentTarget);
              onAction?.();
            }
      }
    >
      <span className="press-visual">{children}</span>
    </button>
  );
}

// Next still owns link eligibility, prefetch and native browser affordances.
// Only accepted same-tab destinations compete, and the latest wins.
let navigationIntent = 0;

type LinkProps = Omit<
  ComponentProps<typeof Link>,
  "href" | "onClick" | "onNavigate" | "ref"
> & {
  href: string;
  mode?: "nav";
  onAction?: () => void;
};

export function PressLink({
  href,
  mode,
  onAction,
  children,
  replace,
  scroll,
  ...props
}: LinkProps) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const current = useRef({ href, onAction });
  useLayoutEffect(() => {
    current.current = { href, onAction };
  }, [href, onAction]);
  const play = usePress();
  const router = useRouter();

  return (
    <Link
      {...props}
      ref={anchor}
      href={href}
      replace={replace}
      scroll={scroll}
      onNavigate={(event) => {
        const control = anchor.current;
        if (!control) return;
        if (mode === "nav") {
          // The selected icon animates on arrival. Growing the outgoing
          // icon as well restarts the same visual change after navigation.
          navigationIntent++;
          return;
        }
        if (!onAction && control.href === location.href) {
          play(control);
          return;
        }
        let intent: number;
        const commit = () => {
          if (onAction) current.current.onAction?.();
          else if (
            current.current.href === href &&
            intent === navigationIntent
          ) {
            if (replace) router.replace(href, { scroll });
            else router.push(href, { scroll });
          }
        };
        const result = play(control, commit);
        if (result !== "immediate") {
          event.preventDefault();
          if (result === "started" && !onAction) intent = ++navigationIntent;
        } else if (onAction) {
          event.preventDefault();
          onAction();
        } else {
          navigationIntent++;
        }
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
  const play = usePress();
  return (
    <a
      {...props}
      onClick={(event) => {
        if (!event.defaultPrevented) play(event.currentTarget);
      }}
    >
      <span className="press-visual">{children}</span>
    </a>
  );
}

export function PressForm({ onSubmit, ...props }: ComponentProps<"form">) {
  const play = usePress();
  const committing = useRef(false);

  function submit(
    event: Parameters<NonNullable<ComponentProps<"form">["onSubmit"]>>[0],
  ) {
    if (committing.current || event.defaultPrevented) {
      onSubmit?.(event);
      return;
    }
    const form = event.currentTarget;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (
      submitter instanceof HTMLButtonElement &&
      play(submitter, () => {
        if (
          submitter.form !== form ||
          !form.isConnected ||
          form.closest("dialog:not([open])")
        )
          return;
        committing.current = true;
        try {
          form.requestSubmit(submitter);
        } finally {
          committing.current = false;
        }
      }) !== "immediate"
    ) {
      event.preventDefault();
      return;
    }
    onSubmit?.(event);
  }

  return <form {...props} onSubmit={submit} />;
}

export function PressChoice({
  input,
  children,
}: {
  input: ComponentProps<"input">;
  children: ReactNode;
}) {
  const label = useRef<HTMLLabelElement>(null);
  const play = usePress();
  return (
    <label ref={label} className="quiz-option">
      <input
        {...input}
        onClick={(event) => {
          if (!event.defaultPrevented && label.current) play(label.current);
        }}
      />
      <span className="press-visual">{children}</span>
    </label>
  );
}
