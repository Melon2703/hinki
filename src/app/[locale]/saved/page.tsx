import { Suspense } from "react";
import { catalogLocale } from "@/features/catalog/mock-catalog";
import { ScreenLoading } from "@/features/catalog/screen-loading";
import { Shell } from "@/features/catalog/presentation";
import { LibraryView } from "@/features/library/collections";

export default async function Saved({ params }: PageProps<"/[locale]/saved">) {
  const locale = catalogLocale((await params).locale);
  return (
    <Suspense fallback={<ScreenLoading screen="saved" />}>
      <Shell>
        <LibraryView locale={locale} />
      </Shell>
    </Suspense>
  );
}
