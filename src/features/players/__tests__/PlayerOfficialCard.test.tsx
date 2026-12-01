import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '../../../i18n';
import { DemoModeProvider } from '../../../shared/context/DemoModeContext';
import { INITIAL_DEMO_PLAYERS } from '../../../shared/mocks/silverFixtures';
import { buildPlayerScoutingProfile } from '../utils/playerScoutingProfile';
import { PlayerOfficialCard } from '../components/PlayerOfficialCard';

describe('PlayerOfficialCard', () => {
  it('renders classic FUT shield SVG card, bio matrix, and PlayStyles without emoji clutter', () => {
    window.localStorage.setItem('mercatoiq_demo_mode', 'true');
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const mbappe = INITIAL_DEMO_PLAYERS[0];
    const profile = buildPlayerScoutingProfile(mbappe);

    const { container } = render(
      <QueryClientProvider client={client}>
        <DemoModeProvider>
          <PlayerOfficialCard player={mbappe} profile={profile} />
        </DemoModeProvider>
      </QueryClientProvider>,
    );

    expect(
      screen.getByRole('img', { name: 'Kylian Mbappé 91 ST' }),
    ).toBeInTheDocument();
    expect(screen.getByText('91')).toBeInTheDocument();
    expect(screen.getByText('ST')).toBeInTheDocument();
    expect(screen.getByText('97')).toBeInTheDocument();
    expect(screen.getByText('PAC')).toBeInTheDocument();
    expect(screen.getByText('Quick Step+')).toBeInTheDocument();
    expect(screen.getByText('Rapid+')).toBeInTheDocument();
    expect(screen.getByText(/INF Clairefontaine/)).toBeInTheDocument();
    expect(container.textContent).not.toContain('★');
  });
});
