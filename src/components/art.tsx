import Image from "next/image";
import grainedArt from "./grained-art.json";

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
      src={`/mimi/${name}${grainedArt.includes(name) ? "-grain.svg" : ".svg"}`}
      alt=""
      width={width}
      height={height}
      unoptimized
    />
  );
}
