import { PressButton } from "@/components/press-feedback";
import Image from "next/image";

export function RemoveAction({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <PressButton
      type="button"
      className="round-action library-icon-action"
      aria-label={label}
      onAction={onClick}
      disabled={disabled}
      wait
    >
      <Image src="/mimi/close.svg" alt="" width={24} height={24} unoptimized />
    </PressButton>
  );
}
