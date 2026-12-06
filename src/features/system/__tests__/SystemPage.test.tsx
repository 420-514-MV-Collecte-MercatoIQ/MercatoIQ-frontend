import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cloneElement, type ReactElement } from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18n from '../../../i18n';
import { ToastProvider } from '../../../shared/context/ToastContext';
import { SystemPage } from '../pages/SystemPage';

const mockUseAuth = vi.fn();

// Give charts a fixed size: jsdom has no layout, so ResponsiveContainer would measure 0x0
vi.mock('recharts', async (importOriginal) => {
  const recharts = await importOriginal<typeof import('recharts')>();
  return {
    ...recharts,
    ResponsiveContainer: ({ children }: { children: ReactElement<{ width?: number; height?: number }> }) =>
      cloneElement(children, { width: 600, height: 260 }),
  };
});

vi.mock('../../auth/context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('../../../shared/context/DemoModeContext', () => ({
  useDemoMode: () => ({ isDemoMode: true, toggleDemoMode: vi.fn() }),
  isDemoModeActive: () => true,
}));

vi.mock('../../../shared/api/healthApi', () => ({
  getHealthStatus: () => Promise.resolve({ latencyMs: 12 }),
}));

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <SystemPage />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('SystemPage in Demo Mode', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders the 3 KPIs and the 3 monitoring charts for admins', async () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isAdmin: true, user: { role: 'admin' } });
    renderPage();

    expect(await screen.findByText(i18n.t('system.kpiBronze'))).toBeInTheDocument();
    expect(screen.getByText(i18n.t('system.kpiLastDuration'))).toBeInTheDocument();
    expect(screen.getByText(i18n.t('system.kpiSuccessRate'))).toBeInTheDocument();
    expect(screen.getByText(i18n.t('system.charts.layerVolume'))).toBeInTheDocument();
    expect(screen.getByText(i18n.t('system.charts.durationHistory'))).toBeInTheDocument();
    expect(screen.getByText(i18n.t('system.charts.triggerBreakdown'))).toBeInTheDocument();
  });

  it('hides KPIs and charts from guests', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isAdmin: false, user: null });
    renderPage();

    expect(screen.queryByText(i18n.t('system.kpiBronze'))).not.toBeInTheDocument();
    expect(screen.queryByText(i18n.t('system.charts.layerVolume'))).not.toBeInTheDocument();
  });

  it('hides KPIs, charts, and internal API endpoint details from non-admin users', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isAdmin: false, user: { role: 'user' } });
    renderPage();

    expect(screen.queryByText(i18n.t('system.charts.triggerBreakdown'))).not.toBeInTheDocument();
    expect(screen.queryByText(i18n.t('system.endpoint'))).not.toBeInTheDocument();
    expect(screen.queryByText(i18n.t('system.latency'))).not.toBeInTheDocument();
    expect(screen.getByText(i18n.t('system.publicStatusTitle'))).toBeInTheDocument();
  });

  it('shows internal API endpoint and diagnostics to admins', async () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isAdmin: true, user: { role: 'admin' } });
    renderPage();

    expect(await screen.findByText(i18n.t('system.endpoint'))).toBeInTheDocument();
    expect(screen.getByText(i18n.t('system.latency'))).toBeInTheDocument();
  });
});
