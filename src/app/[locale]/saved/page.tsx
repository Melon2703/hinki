import { catalogLocale } from "@/features/catalog/mock-catalog";
import { Shell } from "@/features/catalog/presentation";
import { PersonalLibrary } from "@/features/library/collections";

export default async function Saved({
  params,
  searchParams,
}: PageProps<"/[locale]/saved">) {
  const locale = catalogLocale((await params).locale);
  const query = await searchParams;
  const id =
    typeof query.collection === "string" ? query.collection : undefined;
  const view = id
    ? query.action === "add"
      ? "add"
      : "collection"
    : query.view === "new"
      ? "new"
      : query.view === "collections"
        ? "collections"
        : query.view === "routes"
          ? "routes"
          : "places";

  return (
    <Shell active="saved" locale={locale}>
      <PersonalLibrary
        key={`${view}:${id ?? ""}`}
        locale={locale}
        view={view}
        id={id}
      />
    </Shell>
  );
}
