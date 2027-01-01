import { diagram } from "@/lib/diagram";

const points = diagram.corners as [number, number][];

/** The letter B at one of the three stages of its making. */
export function Diagram({ stage }: { stage: "skeleton" | "soft" | "swollen" }) {
  return (
    <svg
      viewBox={`-60 -20 ${diagram.width + 120} ${diagram.height + 40}`}
      className="h-64 w-full"
      role="img"
      aria-label={`The letter B, ${stage}`}
    >
      {stage === "skeleton" ? (
        <>
          <path
            d={diagram.skeleton}
            fill="none"
            stroke="#a39a97"
            strokeWidth="3"
            fillRule="evenodd"
          />
          {points.map(([x, y]) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r="9"
              fill="#0c0b0b"
              stroke="#d23b4b"
              strokeWidth="3"
            />
          ))}
        </>
      ) : (
        <>
          <path
            d={diagram.skeleton}
            fill="none"
            stroke="#3a3033"
            strokeWidth="2"
            strokeDasharray="8 8"
          />
          <path
            d={stage === "soft" ? diagram.soft : diagram.swollen}
            fill="#d23b4b"
            fillRule="evenodd"
          />
        </>
      )}
    </svg>
  );
}
