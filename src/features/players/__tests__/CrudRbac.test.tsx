import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18n from '../../../i18n';
import { ToastProvider } from '../../../shared/context/ToastContext';
import { PlayersPage } from '../pages/PlayersPage';

const mockUseAuth = vi.fn();
const mockUseDemoMode = vi.fn();

vi.mock('../../auth/context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('../../../shared/context/DemoModeContext', () => ({
  useDemoMode: () => mockUseDemoMode(),
  isDemoModeActive: () => false,
}));

vi.mock('../hooks/usePlayersQueries', () => ({
  usePlayersQuery: () => ({
    data: {
      data: [{ player_id: 7, player_name: 'Test Player', market_valuations: [] }],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    },
    isLoading: false,
    isError: false,
  }),
  useDeletePlayerMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useCreatePlayerMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdatePlayerMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  usePlayerImageQuery: () => ({ data: undefined }),
  usePlayerCutoutQuery: () => ({ data: undefined }),
}));

function renderPage() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ToastProvider>
        <MemoryRouter>
          <PlayersPage />
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('Players CRUD RBAC gating', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    mockUseDemoMode.mockReturnValue({ isDemoMode: false });
  });

  it('shows a read-only table to guests in Live API mode', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isAdmin: false });
    renderPage();

    expect(screen.getByText('Test Player')).toBeInTheDocument();
    expect(screen.queryByText(i18n.t('players.addPlayer'))).not.toBeInTheDocument();
    expect(screen.queryByLabelText(i18n.t('common.edit'))).not.toBeInTheDocument();
    expect(screen.queryByLabelText(i18n.t('common.delete'))).not.toBeInTheDocument();
  });

  it('shows a read-only table to non-admin authenticated users', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isAdmin: false });
    renderPage();

    expect(screen.getByText('Test Player')).toBeInTheDocument();
    expect(screen.queryByText(i18n.t('players.addPlayer'))).not.toBeInTheDocument();
    expect(screen.queryByLabelText(i18n.t('common.edit'))).not.toBeInTheDocument();
    expect(screen.queryByLabelText(i18n.t('common.delete'))).not.toBeInTheDocument();
  });

  it('shows mutation controls only to authenticated admins', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isAdmin: true });
    renderPage();

    expect(screen.getByText(i18n.t('players.addPlayer'))).toBeInTheDocument();
    expect(screen.getByLabelText(i18n.t('common.edit'))).toBeInTheDocument();
    expect(screen.getByLabelText(i18n.t('common.delete'))).toBeInTheDocument();
  });

  it('shows mutation controls and a badge in Demo Mode', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isAdmin: false });
    mockUseDemoMode.mockReturnValue({ isDemoMode: true });
    renderPage();

    expect(screen.getByText(i18n.t('common.demoMode'))).toBeInTheDocument();
    expect(screen.getByText(i18n.t('players.addPlayer'))).toBeInTheDocument();
  });
});
