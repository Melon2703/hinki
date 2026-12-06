import { notFound } from "next/navigation";
import { routes } from "@/features/catalog/mock-catalog";

export default async function DetailLayout({
  children,
  params,
}: LayoutProps<"/[locale]/quiz/routes/[slug]">) {
  const { slug } = await params;
  // Validate before the nested loading boundary can start streaming.
  if (!routes.some((item) => item.id === slug)) notFound();
  return children;
}
