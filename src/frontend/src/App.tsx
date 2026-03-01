import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { GameBoard } from "./components/GameBoard";
import { LevelSelect } from "./components/LevelSelect";
import { useBackendData } from "./hooks/useBackend";

type Screen = { type: "levelSelect" } | { type: "game"; levelId: number };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ type: "levelSelect" });
  const { bestScores } = useBackendData();

  const goToLevel = (levelId: number) => {
    setScreen({ type: "game", levelId });
  };

  const goToLevelSelect = () => {
    setScreen({ type: "levelSelect" });
  };

  const goToNextLevel = (currentLevelId: number) => {
    const nextId = currentLevelId + 1;
    if (nextId < 20) {
      setScreen({ type: "game", levelId: nextId });
    } else {
      goToLevelSelect();
    }
  };

  return (
    <>
      <Toaster />
      {screen.type === "levelSelect" ? (
        <LevelSelect onSelectLevel={goToLevel} />
      ) : (
        <GameBoard
          levelId={screen.levelId}
          bestScore={bestScores.get(screen.levelId)}
          onBack={goToLevelSelect}
          onNextLevel={() => goToNextLevel(screen.levelId)}
          hasNextLevel={screen.levelId < 19}
        />
      )}
    </>
  );
}
