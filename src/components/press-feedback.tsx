"use client";

import { motionTiming } from "@/components/motion-timing";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

export function PressFeedback() {
  const pathname = usePathname();
  const navbarMotion = useRef<{
    destination: string;
    animation: Animation;
  } | null>(null);

  useLayoutEffect(() => {
    const motion = navbarMotion.current;
    if (!motion) return;
    navbarMotion.current = null;

    const elapsed = motion.animation.currentTime;
    motion.animation.cancel();
    if (motion.destination !== pathname || typeof elapsed !== "number") return;

    const icon = document.querySelector(
      '.capsule [aria-current="page"] > img, .capsule [aria-current="page"] > [data-nav-icon]',
    );
    if (!icon) return;
    for (const animation of icon.getAnimations()) {
      if (
        "animationName" in animation &&
        animation.animationName === "nav-icon-activate"
      )
        animation.cancel();
    }

    const timing = motionTiming(
      "--motion-duration-200",
      "--motion-easing-ease-out",
    );
    if (elapsed < timing.duration) {
      const continuation = icon.animate(
        [{ scale: "0.475" }, { scale: "1" }],
        timing,
      );
      continuation.currentTime = elapsed;
    }
  }, [pathname]);
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const active = new WeakMap<Element, Animation>();

    const timing = motionTiming(
      "--motion-duration-200",
      "--motion-easing-ease-out",
    );
    let pending: HTMLElement | undefined;
    let replaying = false;

    function cancelPending() {
      pending = undefined;
      navbarMotion.current?.animation.cancel();
      navbarMotion.current = null;
    }

    function respond(event: MouseEvent) {
      if (replaying || event.defaultPrevented) return;
      if (reducedMotion.matches || !(event.target instanceof Element)) return;
      const control = event.target.closest(
        "button:enabled, a[href], input[data-press-feedback]:enabled",
      );
      if (!control || control.closest("[data-suppress-card-click]")) return;
      const inNavbar = control.matches(".capsule a");
      const surface = control.matches(".card-link, .saved-row > a")
        ? (control.closest(".catalog-card, .saved-row") ?? control)
        : control instanceof HTMLInputElement
          ? (control.closest("label") ?? control)
          : control;
      const style = getComputedStyle(control);
      if (style.getPropertyValue("--press-feedback").trim() !== "enabled")
        return;

      if (
        pending === control &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey
      ) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      const scale = Number.parseFloat(getComputedStyle(surface).scale) || 1;
      active.get(surface)?.cancel();
      for (const animation of surface.getAnimations()) {
        if (
          "transitionProperty" in animation &&
          animation.transitionProperty === "scale"
        )
          animation.cancel();
      }
      if (
        inNavbar &&
        control instanceof HTMLAnchorElement &&
        !control.hasAttribute("aria-current") &&
        control.origin === location.origin &&
        control.pathname !== location.pathname &&
        event.button === 0 &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey
      ) {
        cancelPending();
        const animation = surface.animate([{ scale: "0.95" }, { scale: "2" }], {
          ...timing,
          fill: "forwards",
        });
        navbarMotion.current = { destination: control.pathname, animation };
        active.set(surface, animation);
        return;
      }

      const feedback = surface.animate(
        [
          { scale: String(scale), offset: 0 },
          { scale: "0.95", offset: 0.23, easing: timing.easing },
          ...(inNavbar
            ? []
            : [{ scale: "1.018", offset: 0.65, easing: timing.easing }]),
          { scale: "1", offset: 1 },
        ],
        { duration: timing.duration },
      );
      active.set(surface, feedback);
      if (inNavbar) return;

      const shouldWait =
        control instanceof HTMLAnchorElement
          ? control.origin === location.origin &&
            control.href !== location.href &&
            (!control.target || control.target === "_self") &&
            !control.hasAttribute("download")
          : control.hasAttribute("data-press-transition");
      if (
        !shouldWait ||
        !(control instanceof HTMLElement) ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;

      event.preventDefault();
      event.stopPropagation();
      pending = control;
      void feedback.finished.then(
        () => {
          if (pending !== control) return;
          pending = undefined;
          if (!control.isConnected) return;
          replaying = true;
          try {
            control.click();
          } finally {
            replaying = false;
          }
        },
        () => {
          if (pending === control) pending = undefined;
        },
      );
    }

    window.addEventListener("popstate", cancelPending);
    document.addEventListener("click", respond, true);
    return () => {
      cancelPending();
      window.removeEventListener("popstate", cancelPending);
      document.removeEventListener("click", respond, true);
    };
  }, []);

  return null;
}
