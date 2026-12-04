import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cloneElement, type ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18n from '../../../i18n';
import { AppApiError } from '../../../shared/api/httpClient';
import { ToastProvider } from '../../../shared/context/ToastContext';
import { DEMO_ADMIN_METRICS } from '../../../shared/mocks/adminFixtures';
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
const mockTrigger = vi.fn();

vi.mock('../../auth/context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('../../../shared/context/DemoModeContext', () => ({
  useDemoMode: () => ({ isDemoMode: false, toggleDemoMode: vi.fn() }),
  isDemoModeActive: () => false,
}));

vi.mock('../../../shared/api/healthApi', () => ({
  getHealthStatus: () => Promise.resolve({ latencyMs: 12 }),
}));

vi.mock('../api/adminApi', () => ({
  getAdminMetrics: () => Promise.resolve(DEMO_ADMIN_METRICS),
  triggerPipeline: (layer: string) => mockTrigger(layer),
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

const admin = { isAuthenticated: true, isAdmin: true, user: { id: '1', email: 'a@b.c', role: 'admin' } };

describe('Admin pipeline console', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    mockTrigger.mockReset();
  });

  it('renders the 3 operational KPIs and the pipeline_logs table for admins', async () => {
    mockUseAuth.mockReturnValue(admin);
    renderPage();

    expect(await screen.findByText(i18n.t('system.kpiBronze'))).toBeInTheDocument();
    expect(screen.getByText(i18n.t('system.kpiLastDuration'))).toBeInTheDocument();
    expect(screen.getByText(i18n.t('system.kpiSuccessRate'))).toBeInTheDocument();
    expect(screen.getByText(i18n.t('system.kpiBronzeOk'))).toBeInTheDocument();
    expect(screen.getAllByText('84.2 s')).toHaveLength(2);
    expect(screen.getByText('a3f1c2d4')).toBeInTheDocument();
  });

  it('sends the selected layer when triggering the pipeline', async () => {
    mockUseAuth.mockReturnValue(admin);
    mockTrigger.mockResolvedValue(undefined);
    renderPage();

    fireEvent.change(await screen.findByLabelText(i18n.t('system.layerLabel')), {
      target: { value: 'gold' },
    });
    fireEvent.click(screen.getByText(i18n.t('system.triggerPipeline')));

    expect(mockTrigger).toHaveBeenCalledWith('gold');
    expect(await screen.findByText(i18n.t('system.pipelineTriggered'))).toBeInTheDocument();
  });

  it('shows a clear message on 409 Conflict', async () => {
    mockUseAuth.mockReturnValue(admin);
    mockTrigger.mockRejectedValue(new AppApiError('Conflict', { status: 409 }));
    renderPage();

    fireEvent.click(await screen.findByText(i18n.t('system.triggerPipeline')));

    expect(await screen.findByText(i18n.t('system.pipelineAlreadyRunning'))).toBeInTheDocument();
  });

  it('hides the console from guests', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isAdmin: false, user: null });
    renderPage();

    expect(screen.getByText(i18n.t('system.signInRequired'))).toBeInTheDocument();
    expect(screen.queryByText(i18n.t('system.kpiBronze'))).not.toBeInTheDocument();
  });
});
