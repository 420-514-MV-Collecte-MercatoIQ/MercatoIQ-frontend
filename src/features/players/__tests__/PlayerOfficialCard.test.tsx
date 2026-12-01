import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '../../../i18n';
import { DemoModeProvider } from '../../../shared/context/DemoModeContext';
import { INITIAL_DEMO_PLAYERS } from '../../../shared/mocks/silverFixtures';
import { buildPlayerScoutingProfile } from '../utils/playerScoutingProfile';
import { PlayerOfficialCard } from '../components/PlayerOfficialCard';

describe('PlayerOfficialCard', () => {
  it('renders official player card ratings, alternate positions, and PlayStyles+', () => {
    window.localStorage.setItem('mercatoiq_demo_mode', 'true');
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const mbappe = INITIAL_DEMO_PLAYERS[0];
    const profile = buildPlayerScoutingProfile(mbappe);

    render(
      <QueryClientProvider client={client}>
        <DemoModeProvider>
          <PlayerOfficialCard player={mbappe} profile={profile} />
        </DemoModeProvider>
      </QueryClientProvider>,
    );

    expect(screen.getByText('91 OVR · ST')).toBeInTheDocument();
    expect(screen.getByText('Quick Step+')).toBeInTheDocument();
    expect(screen.getByText('Rapid+')).toBeInTheDocument();
    expect(screen.getByText('LW')).toBeInTheDocument();
    expect(screen.getByText('5★')).toBeInTheDocument();
  });
});
