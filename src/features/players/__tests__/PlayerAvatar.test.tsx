import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DemoModeProvider } from '../../../shared/context/DemoModeContext';
import * as playersApi from '../api/playersApi';
import { PlayerAvatar } from '../components/PlayerAvatar';

function renderAvatar(playerId: number, playerName: string) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={client}>
      <DemoModeProvider>
        <PlayerAvatar playerId={playerId} playerName={playerName} />
      </DemoModeProvider>
    </QueryClientProvider>,
  );
}

describe('PlayerAvatar', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders lazy-loaded portrait image when Wikipedia/API returns image_url', async () => {
    vi.spyOn(playersApi, 'getPlayerImage').mockResolvedValue({
      player_id: 342229,
      image_url: 'https://upload.wikimedia.org/mbappe.jpg',
      thumbnail_url: 'https://upload.wikimedia.org/mbappe-thumb.jpg',
      wikipedia_url: 'https://en.wikipedia.org/wiki/Kylian_Mbapp%C3%A9',
    });

    renderAvatar(342229, 'Kylian Mbappé');

    const img = await screen.findByRole('img', { name: 'Kylian Mbappé' });
    expect(img).toHaveAttribute('src', 'https://upload.wikimedia.org/mbappe-thumb.jpg');
    expect(img).toHaveAttribute('loading', 'lazy');

    fireEvent.error(img);
    await waitFor(() => {
      expect(screen.getByText('KM')).toBeInTheDocument();
    });
  });

  it('falls back cleanly to player initials when image_url is null', async () => {
    vi.spyOn(playersApi, 'getPlayerImage').mockResolvedValue({
      player_id: 999,
      image_url: null,
      thumbnail_url: null,
      wikipedia_url: null,
    });

    renderAvatar(999, 'Lamine Yamal');

    await waitFor(() => {
      expect(screen.getByText('LY')).toBeInTheDocument();
    });
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
