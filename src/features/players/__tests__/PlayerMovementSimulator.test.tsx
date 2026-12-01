import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '../../../i18n';
import { INITIAL_DEMO_PLAYERS } from '../../../shared/mocks/silverFixtures';
import { buildPlayerScoutingProfile } from '../utils/playerScoutingProfile';
import { PlayerMovementSimulator } from '../components/PlayerMovementSimulator';

describe('PlayerMovementSimulator', () => {
  it('renders top-down pitch simulation, replay tabs, and interactive controls', () => {
    const mbappe = INITIAL_DEMO_PLAYERS[0];
    const profile = buildPlayerScoutingProfile(mbappe);

    render(<PlayerMovementSimulator player={mbappe} profile={profile} />);

    expect(
      screen.getByRole('img', {
        name: /Top-down pitch simulation for Kylian Mbappé/i,
      }),
    ).toBeInTheDocument();

    const playBtn = screen.getByRole('button', { name: 'Play' });
    fireEvent.click(playBtn);
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();

    const atlTab = screen.getByRole('tab', { name: /Atlético Madrid/i });
    fireEvent.click(atlTab);
    expect(atlTab).toHaveAttribute('aria-selected', 'true');

    const heatmapToggle = screen.getByRole('button', { name: 'Heatmap' });
    expect(heatmapToggle).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(heatmapToggle);
    expect(heatmapToggle).toHaveAttribute('aria-pressed', 'false');
  });
});
