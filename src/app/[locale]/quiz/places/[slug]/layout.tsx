import { notFound } from "next/navigation";
import { places } from "@/features/catalog/mock-catalog";

export default async function DetailLayout({
  children,
  params,
}: LayoutProps<"/[locale]/quiz/places/[slug]">) {
  const { slug } = await params;
  // Validate before the nested loading boundary can start streaming.
  if (!places.some((item) => item.id === slug)) notFound();
  return children;
}
