"use client";

import { usePathname } from "next/navigation";
import { PressButton } from "@/components/press-feedback";
import { Heading, Shell } from "@/features/catalog/shell";

export default function ScreenError({ retry }: { retry: () => void }) {
  const ru = usePathname().split("/")[1] === "ru";

  return (
    <Shell>
      <Heading
        title={ru ? "Не удалось загрузить страницу" : "This page couldn’t load"}
      />
      <PressButton className="primary-action" onAction={retry}>
        {ru ? "Повторить" : "Try again"}
      </PressButton>
    </Shell>
  );
}
