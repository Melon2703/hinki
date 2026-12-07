import { PressLink } from "@/components/press-feedback";
import { setRequestLocale } from "next-intl/server";
import { catalogLocale, labels } from "@/features/catalog/mock-catalog";
import { Art } from "@/components/art";
import { Shell, Wordmark } from "@/features/catalog/shell";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const locale = catalogLocale((await params).locale);
  setRequestLocale(locale);
  const t = labels[locale];
  const other = locale === "ru" ? "en" : "ru";

  return (
    <Shell>
      <header className="home-heading">
        <h1>
          <Wordmark />
        </h1>
        <PressLink
          className="language"
          href={`/${other}`}
          hrefLang={other}
          lang={other}
          aria-label={other === "en" ? "English" : "Русский"}
        >
          {other === "en" ? "eng" : "рус"}
        </PressLink>
      </header>
      <div className="home-cards">
        <PressLink href={`/${locale}/quiz`} className="home-card quiz">
          <div>
            <h2>{t.quiz}</h2>
            <p>{t.quizCopy}</p>
          </div>
          <Art name="quiz-art" width={70} height={72} />
        </PressLink>
        <PressLink className="home-card places" href={`/${locale}/places`}>
          <div>
            <h2>{t.places}</h2>
            <p>{t.placeCopy}</p>
          </div>
          <Art name="places-art" width={85} height={70} />
        </PressLink>
        <PressLink className="home-card routes" href={`/${locale}/routes`}>
          <div>
            <h2>{t.routes}</h2>
            <p>{t.routeCopy}</p>
          </div>
          <Art name="routes-art" width={95} height={74} />
        </PressLink>
      </div>
    </Shell>
  );
}
