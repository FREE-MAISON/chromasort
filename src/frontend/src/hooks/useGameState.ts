import { useCallback, useState } from "react";
import {
  type LevelConfig,
  type TubeState,
  canPour,
  generateLevel,
  isLevelComplete,
  isTubeComplete,
  performPour,
} from "../utils/levelGenerator";

export interface GameState {
  levelConfig: LevelConfig;
  tubes: TubeState[];
  selectedTubeIndex: number | null;
  moves: number;
  isComplete: boolean;
  history: TubeState[][];
}

export function useGameState(levelId: number) {
  const [state, setState] = useState<GameState>(() => {
    const levelConfig = generateLevel(levelId);
    return {
      levelConfig,
      tubes: levelConfig.tubes,
      selectedTubeIndex: null,
      moves: 0,
      isComplete: false,
      history: [],
    };
  });

  const selectTube = useCallback((index: number) => {
    setState((prev) => {
      const { selectedTubeIndex, tubes } = prev;

      // If no tube selected — select this one (unless empty)
      if (selectedTubeIndex === null) {
        if (tubes[index].segments.length === 0) return prev;
        if (isTubeComplete(tubes[index])) return prev;
        return { ...prev, selectedTubeIndex: index };
      }

      // Clicking the same tube — deselect
      if (selectedTubeIndex === index) {
        return { ...prev, selectedTubeIndex: null };
      }

      // Try to pour from selected to this tube
      const from = tubes[selectedTubeIndex];
      const to = tubes[index];

      if (!canPour(from, to)) {
        // Can't pour — try selecting new tube instead
        if (tubes[index].segments.length === 0) {
          return { ...prev, selectedTubeIndex: null };
        }
        if (isTubeComplete(tubes[index])) {
          return { ...prev, selectedTubeIndex: null };
        }
        return { ...prev, selectedTubeIndex: index };
      }

      // Perform pour
      const newTubes = performPour(tubes, selectedTubeIndex, index);
      const complete = isLevelComplete(newTubes);

      return {
        ...prev,
        tubes: newTubes,
        selectedTubeIndex: null,
        moves: prev.moves + 1,
        isComplete: complete,
        history: [...prev.history, tubes],
      };
    });
  }, []);

  const undo = useCallback(() => {
    setState((prev) => {
      if (prev.history.length === 0) return prev;
      const previous = prev.history[prev.history.length - 1];
      return {
        ...prev,
        tubes: previous,
        history: prev.history.slice(0, -1),
        selectedTubeIndex: null,
        moves: Math.max(0, prev.moves - 1),
        isComplete: false,
      };
    });
  }, []);

  const restart = useCallback(() => {
    setState((prev) => {
      const levelConfig = generateLevel(prev.levelConfig.id);
      return {
        levelConfig,
        tubes: levelConfig.tubes,
        selectedTubeIndex: null,
        moves: 0,
        isComplete: false,
        history: [],
      };
    });
  }, []);

  const canUndo = state.history.length > 0;

  return {
    state,
    selectTube,
    undo,
    restart,
    canUndo,
  };
}
