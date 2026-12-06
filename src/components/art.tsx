import Image from "next/image";

export function Art({
  name,
  width,
  height,
  eager = false,
}: {
  name: string;
  width: number;
  height: number;
  eager?: boolean;
}) {
  return (
    <Image
      src={`/mimi/${name}.svg`}
      alt=""
      width={width}
      height={height}
      loading={eager ? "eager" : undefined}
      unoptimized
    />
  );
}
