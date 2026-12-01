import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import '../../../i18n';
import { DemoModeProvider } from '../../../shared/context/DemoModeContext';
import { ToastProvider } from '../../../shared/context/ToastContext';
import { ClubExplorerSection } from '../components/ClubExplorerSection';

function renderExplorer() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <DemoModeProvider>
          <ToastProvider>
            <ClubExplorerSection />
          </ToastProvider>
        </DemoModeProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('ClubExplorerSection', () => {
  beforeEach(() => {
    window.localStorage.setItem('mercatoiq_demo_mode', 'true');
  });

  it('shows club crests first and hides graph/date selectors until a club logo is clicked', async () => {
    renderExplorer();

    const arsenalCard = await screen.findByRole('button', { name: /Arsenal FC/i });
    expect(arsenalCard).toBeInTheDocument();
    expect(
      screen.getByText(
        'Click a club logo above to choose which analytical graph and season period to inspect.',
      ),
    ).toBeInTheDocument();

    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Season date range')).not.toBeInTheDocument();

    fireEvent.click(arsenalCard);

    await waitFor(() => {
      expect(screen.getByText('ACTIVE CLUB WORKSPACE')).toBeInTheDocument();
    });
    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
    expect(screen.getByLabelText('Season date range')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Transfer ROI/i })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('allows switching graph type and season period after selecting a club', async () => {
    const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderExplorer();

    const realMadridCard = await screen.findByRole('button', { name: /Real Madrid/i });
    fireEvent.click(realMadridCard);

    const uclRadio = await screen.findByRole('radio', { name: /UCL vs Domestic/i });
    fireEvent.click(uclRadio);
    expect(uclRadio).toHaveAttribute('aria-checked', 'true');

    const seasonSelect = screen.getByLabelText('Season date range');
    fireEvent.change(seasonSelect, { target: { value: '2024' } });
    expect(seasonSelect).toHaveValue('2024');

    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    consoleWarnSpy.mockRestore();
  });
});
