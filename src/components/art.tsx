import Image from "next/image";

export function Art({
  name,
  width,
  height,
}: {
  name: string;
  width: number;
  height: number;
}) {
  return (
    <Image
      src={`/mimi/${name}.svg`}
      alt=""
      width={width}
      height={height}
      unoptimized
    />
  );
}
