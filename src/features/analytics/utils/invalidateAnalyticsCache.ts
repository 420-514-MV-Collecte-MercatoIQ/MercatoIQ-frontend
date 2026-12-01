import type { QueryClient } from '@tanstack/react-query';

export const GOLD_RECOMPUTE_REFETCH_DELAY_MS = 3500;

const pendingTimers = new WeakMap<QueryClient, ReturnType<typeof setTimeout>>();

/**
 * Cancels any pending delayed analytics refetch timer associated with `queryClient`.
 */
export function clearScheduledAnalyticsInvalidation(queryClient: QueryClient): void {
  const existingTimer = pendingTimers.get(queryClient);
  if (existingTimer !== undefined) {
    clearTimeout(existingTimer);
    pendingTimers.delete(queryClient);
  }
}

/**
 * Invalidates all cached Gold analytics queries immediately after a CRUD mutation,
 * and schedules a single deduplicated delayed invalidation to pick up async Gold recomputation.
 */
export function invalidateAnalyticsAfterMutation(
  queryClient: QueryClient,
  delayMs: number = GOLD_RECOMPUTE_REFETCH_DELAY_MS,
): void {
  void queryClient.invalidateQueries({ queryKey: ['analytics'] });

  clearScheduledAnalyticsInvalidation(queryClient);

  if (delayMs <= 0) {
    return;
  }

  const timer = setTimeout(() => {
    pendingTimers.delete(queryClient);
    void queryClient.invalidateQueries({ queryKey: ['analytics'] });
  }, delayMs);

  pendingTimers.set(queryClient, timer);
}
