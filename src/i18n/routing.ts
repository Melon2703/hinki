import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ru", "en"],
  defaultLocale: "ru",
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
  localePrefix: "always",
});
