"use client";

import { usePathname } from "next/navigation";
import { PressButton } from "@/components/press-feedback";
import { catalogLocale } from "@/features/catalog/mock-catalog";
import { Heading, Shell } from "@/features/catalog/presentation";

export default function ScreenError({ retry }: { retry: () => void }) {
  const en = catalogLocale(usePathname().split("/")[1]) === "en";

  return (
    <Shell>
      <Heading
        title={en ? "This page couldn’t load" : "Не удалось загрузить страницу"}
      />
      <PressButton className="primary-action" onAction={retry}>
        {en ? "Try again" : "Повторить"}
      </PressButton>
    </Shell>
  );
}
