import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '../../../i18n';
import { DemoModeProvider } from '../../../shared/context/DemoModeContext';
import { INITIAL_DEMO_PLAYERS } from '../../../shared/mocks/silverFixtures';
import { buildPlayerScoutingProfile } from '../utils/playerScoutingProfile';
import { PlayerOfficialCard } from '../components/PlayerOfficialCard';

describe('PlayerOfficialCard', () => {
  it('renders integrated transparent PNG cutout inside FUT shield card with stats and PlayStyles', async () => {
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

    await waitFor(() => {
      const svgImages = Array.from(container.querySelectorAll('svg image'));
      const hasTransparentCutout = svgImages.some((el) =>
        (el.getAttribute('href') || '').includes('/player/cutout/'),
      );
      expect(hasTransparentCutout).toBe(true);
    });

    expect(container.textContent).not.toContain('★');
  });
});
