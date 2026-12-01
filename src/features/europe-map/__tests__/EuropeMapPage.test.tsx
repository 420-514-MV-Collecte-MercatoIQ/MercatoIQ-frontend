import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import '../../../i18n';
import { DemoModeProvider } from '../../../shared/context/DemoModeContext';
import { ScoutingCopilotProvider } from '../../copilot/context/ScoutingCopilotContext';
import { EuropeMapPage } from '../pages/EuropeMapPage';

function renderEuropeMap() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <DemoModeProvider>
          <ScoutingCopilotProvider>
            <EuropeMapPage />
          </ScoutingCopilotProvider>
        </DemoModeProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('EuropeMapPage', () => {
  beforeEach(() => {
    window.localStorage.setItem('mercatoiq_demo_mode', 'true');
  });

  it('renders European club pins and updates club dossier on click', async () => {
    renderEuropeMap();

    expect(screen.getByRole('heading', { name: 'Real Madrid' })).toBeInTheDocument();

    const arsenalPin = screen.getByRole('button', { name: 'Arsenal FC (London)' });
    fireEvent.click(arsenalPin);

    expect(screen.getByRole('heading', { name: 'Arsenal FC' })).toBeInTheDocument();
    expect(screen.getByText(/Emirates Stadium/)).toBeInTheDocument();
    expect(screen.getByText(/4-3-3/)).toBeInTheDocument();
    expect(screen.getByText(/Hybrid Desso GrassMaster/)).toBeInTheDocument();
  });

  it('filters plotted club pins by European league', () => {
    renderEuropeMap();

    fireEvent.click(screen.getByRole('button', { name: 'Ligue 1' }));

    expect(screen.getByRole('heading', { name: 'Paris Saint-Germain' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Real Madrid (Madrid)' })).not.toBeInTheDocument();
  });
});
