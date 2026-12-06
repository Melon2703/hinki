import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { TabBar } from "@/features/catalog/tab-bar";
import { labels } from "@/features/catalog/mock-catalog";
import "../globals.css";

export const metadata: Metadata = {
  title: "mimi",
  robots: { index: false, follow: false },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale}>
      <body>
        {children}
        <TabBar locale={locale} labels={labels[locale]} />
      </body>
    </html>
  );
}
