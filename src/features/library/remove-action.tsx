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
    <button
      type="button"
      className="round-action library-icon-action"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      data-press-transition
    >
      <Image src="/mimi/close.svg" alt="" width={24} height={24} unoptimized />
    </button>
  );
}
