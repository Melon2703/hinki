import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { catalogLocale, labels } from "@/features/catalog/mock-catalog";
import { Art, Shell } from "@/features/catalog/presentation";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const locale = catalogLocale((await params).locale);
  setRequestLocale(locale);
  const t = labels[locale];
  const other = locale === "ru" ? "en" : "ru";

  return (
    <Shell active="home" locale={locale}>
      <header className="home-heading">
        <h1>
          <Art name="mimi" width={67} height={27} />
          <span className="sr-only">mimi</span>
        </h1>
        <Link
          className="language"
          href={`/${other}`}
          hrefLang={other}
          lang={other}
        >
          {other === "en" ? "English" : "Русский"}
        </Link>
      </header>
      <div className="home-cards">
        <Link href={`/${locale}/quiz`} className="home-card quiz">
          <div>
            <h2>{t.quiz}</h2>
            <p>{t.quizCopy}</p>
          </div>
          <Art name="quiz-art" width={70} height={72} />
        </Link>
        <Link className="home-card places" href={`/${locale}/places`}>
          <div>
            <h2>{t.places}</h2>
            <p>{t.placeCopy}</p>
          </div>
          <Art name="places-art" width={85} height={70} />
        </Link>
        <Link className="home-card routes" href={`/${locale}/routes`}>
          <div>
            <h2>{t.routes}</h2>
            <p>{t.routeCopy}</p>
          </div>
          <Art name="routes-art" width={95} height={74} />
        </Link>
      </div>
    </Shell>
  );
}
