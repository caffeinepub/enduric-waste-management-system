import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useBackendQuery<T>(
  queryKey: string[],
  queryFn: (actor: any) => Promise<T>,
  options?: { enabled?: boolean }
) {
  const { actor, isFetching } = useActor();

  return useQuery<T>({
    queryKey,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return queryFn(actor);
    },
    enabled: !!actor && !isFetching && (options?.enabled !== false),
  });
}

export function useBackendMutation<TVariables, TData = void>(
  mutationFn: (actor: any, variables: TVariables) => Promise<TData>,
  options?: {
    onSuccess?: (data: TData) => void;
    invalidateQueries?: string[][];
  }
) {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (variables: TVariables) => {
      if (!actor) throw new Error('Actor not available');
      return mutationFn(actor, variables);
    },
    onSuccess: (data) => {
      if (options?.invalidateQueries) {
        options.invalidateQueries.forEach((queryKey) => {
          queryClient.invalidateQueries({ queryKey });
        });
      }
      options?.onSuccess?.(data);
    },
  });
}
