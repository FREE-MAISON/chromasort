import { CheckCircle2, Lock } from "lucide-react";
import { motion } from "motion/react";
import { useBackendData } from "../hooks/useBackend";
import {
  DIFFICULTY_LABELS,
  getDifficultyLevels,
} from "../utils/levelGenerator";

interface LevelSelectProps {
  onSelectLevel: (levelId: number) => void;
}

const DIFFICULTIES = ["easy", "medium", "hard", "expert"] as const;

const DIFFICULTY_STYLES = {
  easy: {
    badge: "badge-easy",
    accentColor: "oklch(0.72 0.22 155)",
    accentMid: "oklch(0.60 0.20 170)",
    glow: "oklch(0.65 0.22 160 / 0.3)",
    cardGlow: "oklch(0.65 0.22 160 / 0.18)",
    cardBorder: "oklch(0.65 0.22 160 / 0.35)",
    headerBg:
      "linear-gradient(135deg, oklch(0.65 0.22 160 / 0.20) 0%, oklch(0.65 0.22 160 / 0.05) 100%)",
    icon: "🌱",
    label: "4 colours · 6 tubes",
    dotColors: ["#6bcb77", "#4ecdc4", "#ffd93d", "#4d96ff"],
  },
  medium: {
    badge: "badge-medium",
    accentColor: "oklch(0.80 0.22 80)",
    accentMid: "oklch(0.68 0.22 65)",
    glow: "oklch(0.72 0.22 80 / 0.3)",
    cardGlow: "oklch(0.72 0.22 80 / 0.18)",
    cardBorder: "oklch(0.72 0.22 80 / 0.35)",
    headerBg:
      "linear-gradient(135deg, oklch(0.72 0.22 80 / 0.20) 0%, oklch(0.72 0.22 80 / 0.05) 100%)",
    icon: "🔥",
    label: "5 colours · 7 tubes",
    dotColors: ["#ff8c42", "#ffd93d", "#f64a4a", "#c77dff", "#4d96ff"],
  },
  hard: {
    badge: "badge-hard",
    accentColor: "oklch(0.72 0.24 35)",
    accentMid: "oklch(0.62 0.22 25)",
    glow: "oklch(0.65 0.22 40 / 0.3)",
    cardGlow: "oklch(0.65 0.22 40 / 0.18)",
    cardBorder: "oklch(0.65 0.22 40 / 0.35)",
    headerBg:
      "linear-gradient(135deg, oklch(0.65 0.22 40 / 0.20) 0%, oklch(0.65 0.22 40 / 0.05) 100%)",
    icon: "💎",
    label: "6 colours · 8 tubes",
    dotColors: [
      "#f64a4a",
      "#ff8c42",
      "#ffd93d",
      "#c77dff",
      "#ff6eb4",
      "#4d96ff",
    ],
  },
  expert: {
    badge: "badge-expert",
    accentColor: "oklch(0.72 0.25 320)",
    accentMid: "oklch(0.60 0.22 305)",
    glow: "oklch(0.65 0.22 320 / 0.3)",
    cardGlow: "oklch(0.65 0.22 320 / 0.18)",
    cardBorder: "oklch(0.65 0.22 320 / 0.35)",
    headerBg:
      "linear-gradient(135deg, oklch(0.65 0.22 320 / 0.20) 0%, oklch(0.65 0.22 320 / 0.05) 100%)",
    icon: "⚡",
    label: "7 colours · 9 tubes",
    dotColors: [
      "#c77dff",
      "#ff6eb4",
      "#f64a4a",
      "#4d96ff",
      "#4ecdc4",
      "#ffd93d",
      "#6bcb77",
    ],
  },
};

export function LevelSelect({ onSelectLevel }: LevelSelectProps) {
  const { completedLevels, bestScores, isLoading } = useBackendData();

  // First easy level is always available
  // Subsequent levels unlock when previous is complete
  const isLevelUnlocked = (levelId: number): boolean => {
    if (levelId === 0) return true;
    return completedLevels.has(levelId - 1);
  };

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Header */}
      <header className="pt-14 pb-8 px-4 text-center relative overflow-hidden">
        {/* Decorative floating colour dots */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          {[
            "#f64a4a",
            "#ff8c42",
            "#ffd93d",
            "#6bcb77",
            "#4ecdc4",
            "#4d96ff",
            "#c77dff",
            "#ff6eb4",
          ].map((c, i) => (
            <div
              key={c}
              className="absolute rounded-full opacity-20 animate-float"
              style={{
                width: 10 + (i % 3) * 6,
                height: 10 + (i % 3) * 6,
                background: c,
                left: `${8 + i * 12}%`,
                top: `${20 + (i % 4) * 18}%`,
                animationDelay: `${i * 0.4}s`,
                animationDuration: `${3 + i * 0.3}s`,
                filter: "blur(1px)",
              }}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10"
        >
          {/* Logo/title */}
          <div className="inline-flex items-center gap-3 mb-3">
            <span className="text-4xl" role="img" aria-label="test tube">
              🧪
            </span>
            <h1
              className="font-display text-5xl sm:text-6xl font-black tracking-tight"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.90 0.18 320) 0%, oklch(0.78 0.25 280) 40%, oklch(0.72 0.25 220) 80%, oklch(0.78 0.22 160) 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                letterSpacing: "-0.02em",
              }}
            >
              ChromaSort
            </h1>
          </div>
          <p className="text-muted-foreground text-sm tracking-wide">
            Sort the colours. Clear the tubes.
          </p>
        </motion.div>
      </header>

      {/* Level groups */}
      <main className="flex-1 max-w-xl mx-auto w-full px-4 pb-16 space-y-6">
        {DIFFICULTIES.map((difficulty, diffIdx) => {
          const levels = getDifficultyLevels(difficulty);
          const style = DIFFICULTY_STYLES[difficulty];
          const completedInGroup = levels.filter((id) =>
            completedLevels.has(id),
          ).length;
          const progressPct = (completedInGroup / levels.length) * 100;

          return (
            <motion.section
              key={difficulty}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: diffIdx * 0.1 + 0.2, duration: 0.4 }}
              aria-labelledby={`difficulty-${difficulty}`}
            >
              {/* Section header card */}
              <div
                className="rounded-2xl mb-3 px-4 py-3"
                style={{
                  background: style.headerBg,
                  border: `1px solid ${style.cardBorder}`,
                  boxShadow: `0 2px 16px ${style.glow}`,
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Colour dot strip preview */}
                    <div className="flex gap-1 items-center">
                      {style.dotColors.slice(0, 4).map((dotColor) => (
                        <div
                          key={dotColor}
                          className="rounded-full"
                          style={{
                            width: 8,
                            height: 8,
                            background: dotColor,
                            boxShadow: `0 0 4px ${dotColor}80`,
                          }}
                        />
                      ))}
                    </div>
                    <h2
                      id={`difficulty-${difficulty}`}
                      className="font-display font-bold text-base"
                      style={{ color: style.accentColor }}
                    >
                      {DIFFICULTY_LABELS[difficulty]}
                    </h2>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full border ${style.badge}`}
                    >
                      {style.label}
                    </span>
                  </div>
                  <span
                    className="text-sm font-bold tabular-nums font-display"
                    style={{
                      color:
                        completedInGroup === levels.length
                          ? style.accentColor
                          : undefined,
                    }}
                  >
                    {completedInGroup}
                    <span className="text-muted-foreground font-normal text-xs">
                      /{levels.length}
                    </span>
                  </span>
                </div>

                {/* Progress bar */}
                <div
                  className="h-1.5 rounded-full overflow-hidden mt-2.5"
                  style={{ background: "oklch(0.25 0.04 280 / 0.8)" }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${style.accentColor}, ${style.accentMid})`,
                      width: `${progressPct}%`,
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{
                      delay: diffIdx * 0.1 + 0.5,
                      duration: 0.7,
                      ease: "easeOut",
                    }}
                  />
                </div>
              </div>

              {/* Level cards */}
              <div className="grid grid-cols-5 gap-2.5">
                {levels.map((levelId, levelIdx) => {
                  const unlocked = isLevelUnlocked(levelId);
                  const completed = completedLevels.has(levelId);
                  const best = bestScores.get(levelId);

                  return (
                    <motion.button
                      key={levelId}
                      initial={{ opacity: 0, scale: 0.75 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        delay: diffIdx * 0.08 + levelIdx * 0.04 + 0.3,
                        type: "spring",
                        stiffness: 260,
                        damping: 22,
                      }}
                      whileHover={unlocked ? { scale: 1.08, y: -2 } : {}}
                      whileTap={unlocked ? { scale: 0.94 } : {}}
                      onClick={() => unlocked && onSelectLevel(levelId)}
                      disabled={!unlocked || isLoading}
                      className={`relative flex flex-col items-center justify-center rounded-xl aspect-square text-center ${
                        unlocked ? "cursor-pointer" : "cursor-not-allowed"
                      }`}
                      style={{
                        background: completed
                          ? `linear-gradient(145deg, ${style.accentColor}28 0%, ${style.accentMid}18 100%)`
                          : unlocked
                            ? "linear-gradient(145deg, oklch(0.22 0.04 280) 0%, oklch(0.19 0.03 280) 100%)"
                            : "oklch(0.16 0.02 280)",
                        border: `1.5px solid ${
                          completed
                            ? style.cardBorder
                            : unlocked
                              ? "oklch(0.32 0.05 280)"
                              : "oklch(0.22 0.03 280)"
                        }`,
                        boxShadow: completed
                          ? `0 0 16px ${style.cardGlow}, inset 0 1px 0 oklch(1 0 0 / 0.1)`
                          : unlocked
                            ? "inset 0 1px 0 oklch(1 0 0 / 0.07), 0 2px 8px oklch(0 0 0 / 0.3)"
                            : "none",
                        opacity: !unlocked ? 0.45 : 1,
                      }}
                      aria-label={`Level ${levelIdx + 1}${completed ? `, completed in ${best} moves` : ""}${!unlocked ? ", locked" : ""}`}
                    >
                      {!unlocked ? (
                        <Lock className="w-4 h-4 opacity-40" />
                      ) : completed ? (
                        <>
                          <CheckCircle2
                            className="w-5 h-5 mb-0.5"
                            style={{ color: style.accentColor }}
                          />
                          {best !== undefined && (
                            <span
                              className="text-[9px] leading-tight font-bold tabular-nums"
                              style={{
                                color: style.accentColor,
                                opacity: 0.85,
                              }}
                            >
                              {best}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="font-display font-bold text-lg text-foreground">
                          {levelIdx + 1}
                        </span>
                      )}

                      {/* Next-to-play shimmer dot */}
                      {unlocked &&
                        !completed &&
                        levelIdx === completedInGroup &&
                        completedInGroup < levels.length && (
                          <div
                            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full animate-pulse"
                            style={{ background: style.accentColor }}
                            aria-hidden="true"
                          />
                        )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>
          );
        })}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center">
        <p className="text-xs text-muted-foreground opacity-50">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:opacity-100"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
