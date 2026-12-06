import localFont from "next/font/local";
import type { Metadata, Viewport } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { TabBar } from "@/features/catalog/tab-bar";
import { labels } from "@/features/catalog/mock-catalog";
import { WordmarkArtwork } from "@/components/brand-artwork";
import { Flower } from "@/features/catalog/presentation";
import "../globals.css";

const poppins = localFont({
  src: [
    { path: "../../../public/fonts/Poppins-Regular.ttf", weight: "400" },
    { path: "../../../public/fonts/Poppins-Medium.ttf", weight: "500" },
    { path: "../../../public/fonts/Poppins-SemiBold.ttf", weight: "600" },
    { path: "../../../public/fonts/Poppins-Bold.ttf", weight: "700 900" },
  ],
  variable: "--poppins",
  fallback: ["system-ui", "sans-serif"],
});

export const viewport: Viewport = { viewportFit: "cover" };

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
      <body className={poppins.variable}>
        <div className="page-frame">
          <Flower />
          <div className="shared-wordmark" aria-hidden="true">
            <WordmarkArtwork />
          </div>
          {children}
        </div>
        <TabBar locale={locale} labels={labels[locale]} />
      </body>
    </html>
  );
}
