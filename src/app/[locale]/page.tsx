import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const otherLocale = locale === "ru" ? "en" : "ru";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center gap-5 px-6 py-12">
      <h1 className="text-5xl font-semibold tracking-tight">Hinki</h1>
      <p className="max-w-sm text-lg">{t("status")}</p>
      <Link
        className="w-fit font-medium underline underline-offset-4"
        href={`/${otherLocale}`}
        hrefLang={otherLocale}
        lang={otherLocale}
      >
        {t("otherLanguage")}
      </Link>
    </main>
  );
}
