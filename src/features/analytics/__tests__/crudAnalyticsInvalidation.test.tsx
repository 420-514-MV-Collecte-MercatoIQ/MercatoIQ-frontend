import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as playersApi from '../../players/api/playersApi';
import {
  useCreatePlayerMutation,
  useDeletePlayerMutation,
  useUpdatePlayerMutation,
} from '../../players/hooks/usePlayersQueries';
import * as transfersApi from '../../transfers/api/transfersApi';
import {
  useCreateTransferMutation,
  useDeleteTransferMutation,
  useUpdateTransferMutation,
} from '../../transfers/hooks/useTransfersQueries';
import {
  GOLD_RECOMPUTE_REFETCH_DELAY_MS,
  clearScheduledAnalyticsInvalidation,
} from '../utils/invalidateAnalyticsCache';

vi.mock('../../players/api/playersApi', () => ({
  getPlayers: vi.fn(),
  getPlayerById: vi.fn(),
  getPlayerImage: vi.fn(),
  createPlayer: vi.fn(),
  updatePlayer: vi.fn(),
  deletePlayer: vi.fn(),
}));

vi.mock('../../transfers/api/transfersApi', () => ({
  getTransfers: vi.fn(),
  createTransfer: vi.fn(),
  updateTransfer: vi.fn(),
  deleteTransfer: vi.fn(),
}));

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('CRUD analytics cache invalidation', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.useFakeTimers();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    vi.mocked(playersApi.createPlayer).mockResolvedValue({} as never);
    vi.mocked(playersApi.updatePlayer).mockResolvedValue({} as never);
    vi.mocked(playersApi.deletePlayer).mockResolvedValue({ deleted: true, player_id: 101 });
    vi.mocked(transfersApi.createTransfer).mockResolvedValue({} as never);
    vi.mocked(transfersApi.updateTransfer).mockResolvedValue({} as never);
    vi.mocked(transfersApi.deleteTransfer).mockResolvedValue({ deleted: true, id: 'tr-1' });
  });

  afterEach(() => {
    clearScheduledAnalyticsInvalidation(queryClient);
    queryClient.clear();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  const mutationCases = [
    {
      name: 'useCreatePlayerMutation',
      useHook: useCreatePlayerMutation,
      invoke: (mutateAsync: (arg: { player_id: number; player_name: string }) => Promise<unknown>) =>
        mutateAsync({ player_id: 101, player_name: 'Test Player' }),
      expectedEntityKeys: [['players']],
    },
    {
      name: 'useUpdatePlayerMutation',
      useHook: useUpdatePlayerMutation,
      invoke: (mutateAsync: (arg: { playerId: number; payload: { position: string } }) => Promise<unknown>) =>
        mutateAsync({ playerId: 101, payload: { position: 'Attack' } }),
      expectedEntityKeys: [['players'], ['players', 'detail']],
    },
    {
      name: 'useDeletePlayerMutation',
      useHook: useDeletePlayerMutation,
      invoke: (mutateAsync: (arg: number) => Promise<unknown>) => mutateAsync(101),
      expectedEntityKeys: [['players']],
    },
    {
      name: 'useCreateTransferMutation',
      useHook: useCreateTransferMutation,
      invoke: (
        mutateAsync: (arg: { player_id: number; season: number; competition_id: string }) => Promise<unknown>,
      ) => mutateAsync({ player_id: 101, season: 2025, competition_id: 'FR1' }),
      expectedEntityKeys: [['transfers']],
    },
    {
      name: 'useUpdateTransferMutation',
      useHook: useUpdateTransferMutation,
      invoke: (mutateAsync: (arg: { id: string; payload: { transfer_fee_eur: number } }) => Promise<unknown>) =>
        mutateAsync({ id: 'tr-1', payload: { transfer_fee_eur: 15_000_000 } }),
      expectedEntityKeys: [['transfers']],
    },
    {
      name: 'useDeleteTransferMutation',
      useHook: useDeleteTransferMutation,
      invoke: (mutateAsync: (arg: string) => Promise<unknown>) => mutateAsync('tr-1'),
      expectedEntityKeys: [['transfers']],
    },
  ] as const;

  it.each(mutationCases)(
    '$name invalidates root ["analytics"] immediately and schedules a delayed refetch',
    async ({ useHook, invoke, expectedEntityKeys }) => {
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
      const { result } = renderHook(() => useHook(), {
        wrapper: createWrapper(queryClient),
      });

      await act(async () => {
        await invoke(result.current.mutateAsync as never);
      });

      const immediateKeys = invalidateSpy.mock.calls.map(([filters]) => filters?.queryKey);
      for (const key of expectedEntityKeys) {
        expect(immediateKeys).toContainEqual(key);
      }
      expect(immediateKeys).toContainEqual(['analytics']);
      expect(immediateKeys).not.toContainEqual(['analytics', 'kpis']);

      const immediateAnalyticsCalls = immediateKeys.filter(
        (key) => Array.isArray(key) && key.length === 1 && key[0] === 'analytics',
      );
      expect(immediateAnalyticsCalls).toHaveLength(1);

      act(() => {
        vi.advanceTimersByTime(GOLD_RECOMPUTE_REFETCH_DELAY_MS - 1);
      });
      expect(
        invalidateSpy.mock.calls.filter(([filters]) => filters?.queryKey?.[0] === 'analytics'),
      ).toHaveLength(1);

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(
        invalidateSpy.mock.calls.filter(([filters]) => filters?.queryKey?.[0] === 'analytics'),
      ).toHaveLength(2);
    },
  );

  it('deduplicates delayed ["analytics"] invalidation across rapid consecutive mutations', async () => {
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const wrapper = createWrapper(queryClient);
    const { result: createPlayerHook } = renderHook(() => useCreatePlayerMutation(), { wrapper });
    const { result: createTransferHook } = renderHook(() => useCreateTransferMutation(), { wrapper });

    await act(async () => {
      await createPlayerHook.current.mutateAsync({ player_id: 202, player_name: 'Rapid Player' });
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    await act(async () => {
      await createTransferHook.current.mutateAsync({
        player_id: 202,
        season: 2025,
        competition_id: 'GB1',
      });
    });

    const beforeSecondDelay = invalidateSpy.mock.calls.filter(
      ([filters]) => filters?.queryKey?.[0] === 'analytics',
    );
    expect(beforeSecondDelay).toHaveLength(2);

    act(() => {
      vi.advanceTimersByTime(GOLD_RECOMPUTE_REFETCH_DELAY_MS);
    });

    const afterDelay = invalidateSpy.mock.calls.filter(
      ([filters]) => filters?.queryKey?.[0] === 'analytics',
    );
    expect(afterDelay).toHaveLength(3);
  });
});
