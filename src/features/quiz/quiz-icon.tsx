import { Art } from "@/components/art";

export function QuizIcon({ name }: { name: string }) {
  const layers = {
    infinity: [["infinity", 19.726, 10.972, 2.1, 6.4]],
    nature: [
      ["nature-ink", 15.831, 15.831, 4.1, 4.1],
      ["nature-tip", 3.3, 3.3, 17.35, 3.35],
    ],
    water: [
      ["water-ink", 17.3, 11.124, 3.1, 5.7],
      ["water-tip", 3, 3, 18, 7.5],
    ],
  } as const;
  if (name in layers) {
    const icon = name as keyof typeof layers;
    return (
      <span className="quiz-icon" aria-hidden="true">
        <span className="quiz-icon-canvas">
          {layers[icon].map(([asset, width, height, left, top]) => (
            <span key={asset} style={{ left, top }}>
              <Art name={`quiz-${asset}`} width={width} height={height} />
            </span>
          ))}
        </span>
      </span>
    );
  }
  return (
    <Art
      name={
        ["places", "routes", "duration"].includes(name) ? name : `quiz-${name}`
      }
      width={24}
      height={24}
    />
  );
}
