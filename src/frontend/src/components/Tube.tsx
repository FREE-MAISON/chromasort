import type React from "react";
import {
  COLOR_GLOW,
  COLOR_VALUES,
  type TubeState,
  isTubeComplete,
} from "../utils/levelGenerator";

interface TubeProps {
  tube: TubeState;
  index: number;
  isSelected: boolean;
  onClick: (index: number) => void;
}

export function Tube({ tube, index, isSelected, onClick }: TubeProps) {
  const complete = isTubeComplete(tube);
  const isEmpty = tube.segments.length === 0;
  const topColor =
    tube.segments.length > 0 ? tube.segments[tube.segments.length - 1] : null;

  const containerClass = [
    "tube-container",
    isSelected ? "selected" : "",
    complete ? "complete" : "",
    isEmpty && !isSelected ? "disabled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  // Height based on capacity (4 segments × 44px each + some padding)
  const tubeHeight = tube.capacity * 44 + 24;
  const emptyCount = tube.capacity - tube.segments.length;

  // Dynamic glow from top colour when selected
  const selectedGlowStyle: React.CSSProperties =
    isSelected && topColor
      ? {
          boxShadow: `
            inset 3px 0 12px oklch(1 0 0 / 0.06),
            inset -3px 0 12px oklch(0 0 0 / 0.20),
            inset 0 -4px 16px oklch(0 0 0 / 0.25),
            0 0 0 2.5px ${COLOR_VALUES[topColor]},
            0 0 20px ${COLOR_GLOW[topColor]},
            0 0 45px ${COLOR_GLOW[topColor]},
            0 16px 40px oklch(0 0 0 / 0.5)
          `,
          borderColor: `${COLOR_VALUES[topColor]}99`,
        }
      : {};

  return (
    <button
      type="button"
      className={containerClass}
      style={{ height: tubeHeight, ...selectedGlowStyle }}
      onClick={() => onClick(index)}
      aria-label={`Tube ${index + 1}${isSelected ? " (selected)" : ""}${complete ? " (complete)" : ""}`}
    >
      {/* Tube mouth rim highlight */}
      <div
        className="absolute top-0 left-0 right-0 pointer-events-none z-20"
        style={{
          height: "3px",
          background:
            "linear-gradient(90deg, transparent 5%, oklch(1 0 0 / 0.5) 30%, oklch(1 0 0 / 0.7) 50%, oklch(1 0 0 / 0.5) 70%, transparent 95%)",
          borderRadius: "8px 8px 0 0",
        }}
        aria-hidden="true"
      />

      {/* Tube inner container — segments stack from bottom */}
      <div
        className="absolute inset-0 flex flex-col justify-end"
        style={{ padding: "10px 5px 12px" }}
      >
        {tube.segments.map((color, segIdx) => {
          const isTop = segIdx === tube.segments.length - 1;
          const isBottom = segIdx === 0;
          const isSingleSeg = tube.segments.length === 1;

          return (
            <div
              key={`seg-${segIdx}-${color}`}
              className="color-segment animate-segment-drop"
              style={{
                height: "40px",
                marginTop: segIdx > 0 ? "1px" : "0",
                borderRadius: isSingleSeg
                  ? "4px 4px 18px 18px"
                  : isBottom
                    ? "0 0 18px 18px"
                    : isTop
                      ? "4px 4px 0 0"
                      : "0",
                background: `linear-gradient(160deg,
                  color-mix(in oklch, ${COLOR_VALUES[color]} 70%, white 30%) 0%,
                  ${COLOR_VALUES[color]} 40%,
                  color-mix(in oklch, ${COLOR_VALUES[color]} 85%, black 15%) 100%
                )`,
                boxShadow: isTop
                  ? `0 -3px 10px ${COLOR_GLOW[color]}, inset 0 1px 3px rgba(255,255,255,0.3)`
                  : isBottom
                    ? "inset 0 -3px 8px rgba(0,0,0,0.2)"
                    : "none",
                filter: complete
                  ? "brightness(1.15) saturate(1.3)"
                  : "brightness(1.0) saturate(1.1)",
                transition: "all 0.2s ease",
                animationDelay: `${segIdx * 0.04}s`,
              }}
              aria-hidden="true"
            />
          );
        })}

        {/* Empty slot indicators */}
        {Array.from({ length: emptyCount }).map((_, emptyIdx) => (
          <div
            key={`empty-slot-${tube.capacity}-${emptyIdx}`}
            className="color-segment"
            style={{
              height: "40px",
              marginTop: emptyIdx > 0 || tube.segments.length > 0 ? "1px" : "0",
              borderRadius:
                tube.segments.length === 0 && emptyIdx === tube.capacity - 1
                  ? "0 0 18px 18px"
                  : emptyIdx === 0
                    ? "4px 4px 0 0"
                    : "0",
              background: "transparent",
            }}
            aria-hidden="true"
          />
        ))}
      </div>

      {/* Complete checkmark overlay */}
      {complete && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <div
            className="rounded-full flex items-center justify-center animate-scale-in"
            style={{
              width: 26,
              height: 26,
              background: "oklch(1 0 0 / 0.92)",
              boxShadow: `0 2px 12px rgba(0,0,0,0.25), 0 0 0 2px ${topColor ? `${COLOR_VALUES[topColor]}60` : "transparent"}`,
              position: "absolute",
              top: "50%",
              transform: "translateY(-50%)",
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 7l3.5 3.5L12 3.5"
                stroke={topColor ? COLOR_VALUES[topColor] : "#22c55e"}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      )}
    </button>
  );
}
