import Link from "next/link";
import { getLocale } from "next-intl/server";
import { catalogLocale, labels } from "@/features/catalog/mock-catalog";
import { Art, Heading, Shell } from "@/features/catalog/presentation";

export default async function CatalogNotFound() {
  const locale = catalogLocale(await getLocale());
  const t = labels[locale];
  return (
    <Shell active="places" locale={locale}>
      <Heading title={t.places} />
      <div className="state-icon">
        <Art name="info" width={24} height={24} />
      </div>
      <h2 className="state-title">
        {locale === "en" ? "This place is unavailable" : "Место недоступно"}
      </h2>
      <p className="state-copy">
        {locale === "en"
          ? "The link may be out of date or the place may no longer be published"
          : "Возможно, ссылка устарела или место сняли с публикации"}
      </p>
      <Link className="primary-action" href={`/${locale}/places`}>
        {t.browse}
      </Link>
    </Shell>
  );
}
