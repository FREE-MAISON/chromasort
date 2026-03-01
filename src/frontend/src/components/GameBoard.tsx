import { Button } from "@/components/ui/button";
import { ArrowLeft, RotateCcw, Trophy, Undo2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useCompleteLevelMutation } from "../hooks/useBackend";
import { useGameState } from "../hooks/useGameState";
import {
  DIFFICULTY_LABELS,
  type TubeState,
  getLevelDifficulty,
} from "../utils/levelGenerator";
import { Tube } from "./Tube";

interface GameBoardProps {
  levelId: number;
  bestScore: number | undefined;
  onBack: () => void;
  onNextLevel: () => void;
  hasNextLevel: boolean;
}

export function GameBoard({
  levelId,
  bestScore,
  onBack,
  onNextLevel,
  hasNextLevel,
}: GameBoardProps) {
  const { state, selectTube, undo, restart, canUndo } = useGameState(levelId);
  const completeMutation = useCompleteLevelMutation();
  const hasCompletedRef = useRef(false);

  const difficulty = getLevelDifficulty(levelId);
  const difficultyLabel = DIFFICULTY_LABELS[difficulty];
  const levelNumber = (levelId % 5) + 1;

  // Track last levelId to detect changes
  const lastLevelIdRef = useRef(levelId);
  if (lastLevelIdRef.current !== levelId) {
    lastLevelIdRef.current = levelId;
    hasCompletedRef.current = false;
  }

  useEffect(() => {
    if (state.isComplete && !hasCompletedRef.current) {
      hasCompletedRef.current = true;
      completeMutation.mutate({ levelId, moves: state.moves });
    }
  }, [state.isComplete, levelId, state.moves, completeMutation]);

  const { tubes, selectedTubeIndex, moves, isComplete } = state;
  const isNewBest = bestScore === undefined || state.moves < bestScore;

  const difficultyColorClass: Record<string, string> = {
    easy: "text-emerald-400",
    medium: "text-yellow-400",
    hard: "text-orange-400",
    expert: "text-pink-400",
  };

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Header */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md"
        style={{
          background: "oklch(0.14 0.025 280 / 0.9)",
          borderBottom: "1px solid oklch(0.30 0.04 280)",
        }}
      >
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="shrink-0 hover:bg-white/10"
            aria-label="Back to level select"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <div className="flex-1 min-w-0">
            <h1 className="font-display font-bold text-base text-foreground truncate">
              <span className={difficultyColorClass[difficulty]}>
                {difficultyLabel}
              </span>{" "}
              · Level {levelNumber}
            </h1>
            <p className="text-xs text-muted-foreground">
              {moves} move{moves !== 1 ? "s" : ""}
              {bestScore !== undefined && (
                <span className="ml-2 opacity-60">Best: {bestScore}</span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={undo}
              disabled={!canUndo}
              className="hover:bg-white/10 disabled:opacity-30"
              aria-label="Undo last move"
            >
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={restart}
              className="hover:bg-white/10"
              aria-label="Restart level"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Game area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 relative">
        {/* Ambient background glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 60%, oklch(0.22 0.08 280 / 0.5) 0%, transparent 70%)",
          }}
        />

        {/* Tubes grid */}
        <div className="w-full max-w-2xl relative z-10">
          <TubeGrid
            tubes={tubes}
            selectedTubeIndex={selectedTubeIndex}
            onTubeClick={selectTube}
          />

          {/* Surface/table under tubes */}
          <div
            className="mt-4 mx-auto"
            style={{
              height: "2px",
              maxWidth: "80%",
              background:
                "linear-gradient(90deg, transparent 0%, oklch(1 0 0 / 0.08) 30%, oklch(1 0 0 / 0.14) 50%, oklch(1 0 0 / 0.08) 70%, transparent 100%)",
              borderRadius: "9999px",
            }}
            aria-hidden="true"
          />
        </div>

        {/* Hint */}
        <p className="mt-6 text-xs text-muted-foreground text-center opacity-50 relative z-10 tracking-wide">
          Tap a tube to select · tap another to pour
        </p>
      </main>

      {/* Win Modal */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0"
              style={{
                background: "oklch(0 0 0 / 0.7)",
                backdropFilter: "blur(8px)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            />

            {/* Modal */}
            <motion.div
              className="relative z-10 w-full max-w-sm rounded-2xl p-6 text-center"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.20 0.04 280) 0%, oklch(0.18 0.06 300) 100%)",
                border: "1px solid oklch(0.35 0.08 300)",
                boxShadow:
                  "0 0 40px oklch(0.72 0.22 320 / 0.3), 0 20px 60px oklch(0 0 0 / 0.5)",
              }}
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: "spring", damping: 18, stiffness: 200 }}
            >
              {/* Trophy icon */}
              <motion.div
                className="mx-auto mb-4 w-16 h-16 rounded-full flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.85 0.22 75) 0%, oklch(0.75 0.22 50) 100%)",
                }}
                animate={{ rotate: [0, -10, 10, -5, 5, 0] }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                <Trophy className="w-8 h-8 text-white" />
              </motion.div>

              <h2
                className="font-display text-3xl font-bold mb-1"
                style={{ color: "oklch(0.95 0.08 75)" }}
              >
                Level Complete!
              </h2>

              <p className="text-muted-foreground mb-4">
                {difficultyLabel} · Level {levelNumber}
              </p>

              {/* Score display */}
              <div className="flex items-center justify-center gap-6 mb-6">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                    Moves
                  </p>
                  <p className="font-display text-3xl font-bold text-foreground">
                    {moves}
                  </p>
                </div>
                {bestScore !== undefined && (
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                      Best
                    </p>
                    <p
                      className="font-display text-3xl font-bold"
                      style={{ color: "oklch(0.78 0.2 140)" }}
                    >
                      {isNewBest ? moves : bestScore}
                    </p>
                  </div>
                )}
              </div>

              {isNewBest && moves > 0 && (
                <motion.div
                  className="mb-4 px-3 py-1.5 rounded-full text-sm font-semibold inline-block"
                  style={{
                    background: "oklch(0.78 0.2 140 / 0.2)",
                    color: "oklch(0.78 0.2 140)",
                    border: "1px solid oklch(0.78 0.2 140 / 0.4)",
                  }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: "spring" }}
                >
                  🎉 New Best Score!
                </motion.div>
              )}

              {/* Buttons */}
              <div className="flex flex-col gap-3">
                {hasNextLevel && (
                  <Button
                    onClick={onNextLevel}
                    className="w-full font-semibold text-white"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.72 0.22 320) 0%, oklch(0.65 0.25 280) 100%)",
                      boxShadow: "0 4px 20px oklch(0.72 0.22 320 / 0.4)",
                    }}
                  >
                    Next Level →
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={restart}
                  className="w-full border-white/20 hover:bg-white/10"
                >
                  Play Again
                </Button>
                <Button
                  variant="ghost"
                  onClick={onBack}
                  className="w-full text-muted-foreground hover:text-foreground hover:bg-white/5"
                >
                  Level Select
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TubeGrid({
  tubes,
  selectedTubeIndex,
  onTubeClick,
}: {
  tubes: TubeState[];
  selectedTubeIndex: number | null;
  onTubeClick: (index: number) => void;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
      {tubes.map((tube, idx) => {
        const tubeKey = `tube-pos-${idx}`;
        return (
          <motion.div
            key={tubeKey}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06, duration: 0.3 }}
          >
            <Tube
              tube={tube}
              index={idx}
              isSelected={selectedTubeIndex === idx}
              onClick={onTubeClick}
            />
          </motion.div>
        );
      })}
    </div>
  );
}
