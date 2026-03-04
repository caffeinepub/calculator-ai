import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useGetHistory() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<[string, string]>>({
    queryKey: ["history"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useEvaluateExpression() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (expression: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.evaluateExpression(expression);
    },
  });
}

export function useSaveCalculation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      expression,
      result,
    }: {
      expression: string;
      result: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.saveCalculation(expression, result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}

export function useClearHistory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return actor.clearHistory();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}

export function useAskMathAssistant() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (question: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.askMathAssistant(question);
    },
  });
}
