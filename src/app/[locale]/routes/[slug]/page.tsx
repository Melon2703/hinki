import { notFound } from "next/navigation";
import { catalogLocale, routes } from "@/features/catalog/mock-catalog";
import { RouteDetail } from "@/features/catalog/route-detail";

export default async function RoutePage({
  params,
  searchParams,
}: PageProps<"/[locale]/routes/[slug]">) {
  const { slug, locale: param } = await params;
  const locale = catalogLocale(param);
  const route = routes.find((entry) => entry.id === slug);
  if (!route) notFound();
  return (
    <RouteDetail locale={locale} route={route} query={await searchParams} />
  );
}
