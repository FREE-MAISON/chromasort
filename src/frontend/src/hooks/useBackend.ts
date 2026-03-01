import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useBackendData() {
  const { actor, isFetching: actorFetching } = useActor();

  const completedLevelsQuery = useQuery<bigint[]>({
    queryKey: ["completedLevels"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCompletedLevels();
    },
    enabled: !!actor && !actorFetching,
    staleTime: 30_000,
  });

  const scoresQuery = useQuery<Array<{ moves: bigint; levelId: bigint }>>({
    queryKey: ["scores"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getScores();
    },
    enabled: !!actor && !actorFetching,
    staleTime: 30_000,
  });

  const completedLevels = new Set(
    (completedLevelsQuery.data ?? []).map((id) => Number(id)),
  );

  const bestScores = new Map<number, number>(
    (scoresQuery.data ?? []).map((s) => [Number(s.levelId), Number(s.moves)]),
  );

  return {
    completedLevels,
    bestScores,
    isLoading: completedLevelsQuery.isLoading || scoresQuery.isLoading,
    actorFetching,
  };
}

export function useCompleteLevelMutation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      levelId,
      moves,
    }: {
      levelId: number;
      moves: number;
    }) => {
      if (!actor) return;
      await Promise.all([
        actor.markLevelComplete(BigInt(levelId)),
        actor.saveScore(BigInt(levelId), BigInt(moves)),
      ]);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["completedLevels"] });
      queryClient.invalidateQueries({ queryKey: ["scores"] });
    },
  });
}
