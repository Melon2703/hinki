"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

let registration: Promise<ServiceWorkerRegistration> | undefined;

export function ServiceWorker() {
  const pathname = usePathname();
  const locale = pathname.split("/")[1];
  useEffect(() => {
    if (locale !== "en" && locale !== "ru") return;
    // Locale changes through the client router may never reach the proxy as documents.
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  }, [locale]);

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    )
      return;

    const standalone =
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone;
    if (!standalone) return;

    let cancelled = false;
    const prepareOffline = async () => {
      const controller = navigator.serviceWorker.controller;
      if (controller && !navigator.onLine) {
        controller.postMessage({
          type: "prepare",
          pathname,
          standalone: false,
        });
        return;
      }
      registration ??= navigator.serviceWorker.register("/sw.js", {
        updateViaCache: "none",
      });
      await registration;
      const { active } = await navigator.serviceWorker.ready;
      if (!cancelled && navigator.onLine) {
        active?.postMessage({ type: "prepare", pathname, standalone: true });
      }
    };
    const afterLoad = () => {
      void prepareOffline().catch(() => {
        registration = undefined;
      });
    };

    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", afterLoad);
    };
  }, [pathname]);

  return null;
}
