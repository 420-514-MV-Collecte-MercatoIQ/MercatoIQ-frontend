import {
  AppApiError,
  assertObjectPayload,
  assertPaginatedPayload,
  httpClient,
} from '../../../shared/api/httpClient';
import { cleanQueryParams } from '../../../shared/api/queryParams';
import { isDemoModeActive } from '../../../shared/context/DemoModeContext';
import { demoDataService } from '../../../shared/mocks/demoData';
import type { PaginatedResponse } from '../../../shared/types/common.types';
import type {
  CreatePlayerPayload,
  PlayerImageResponse,
  PlayerQueryParams,
  SilverPlayer,
  UpdatePlayerPayload,
} from '../../../shared/types/domain.types';

export async function getPlayers(
  query: PlayerQueryParams,
): Promise<PaginatedResponse<SilverPlayer>> {
  if (isDemoModeActive()) {
    return demoDataService.getPlayers(query);
  }
  const { data } = await httpClient.get<PaginatedResponse<SilverPlayer>>('/players', {
    params: cleanQueryParams(query),
  });
  return assertPaginatedPayload<SilverPlayer>(data, '/players');
}

export async function getPlayerById(playerId: number): Promise<SilverPlayer> {
  if (isDemoModeActive()) {
    const found = demoDataService.getPlayer(playerId);
    if (!found) {
      throw new AppApiError(`Player #${playerId} not found`, { status: 404 });
    }
    return found;
  }
  const { data } = await httpClient.get<SilverPlayer>(`/players/${playerId}`);
  return assertObjectPayload<SilverPlayer>(data, `/players/${playerId}`);
}

export async function createPlayer(payload: CreatePlayerPayload): Promise<SilverPlayer> {
  if (isDemoModeActive()) {
    return demoDataService.createPlayer(payload);
  }
  const { data } = await httpClient.post<SilverPlayer>('/players', payload);
  return assertObjectPayload<SilverPlayer>(data, '/players');
}

export async function updatePlayer(
  playerId: number,
  payload: UpdatePlayerPayload,
): Promise<SilverPlayer> {
  if (isDemoModeActive()) {
    const updated = demoDataService.updatePlayer(playerId, payload);
    if (!updated) {
      throw new AppApiError(`Player #${playerId} not found`, { status: 404 });
    }
    return updated;
  }
  const { data } = await httpClient.patch<SilverPlayer>(`/players/${playerId}`, payload);
  return assertObjectPayload<SilverPlayer>(data, `/players/${playerId}`);
}

export async function deletePlayer(playerId: number): Promise<{ deleted: boolean; player_id: number }> {
  if (isDemoModeActive()) {
    return demoDataService.removePlayer(playerId);
  }
  const { data } = await httpClient.delete<{ deleted: boolean; player_id: number }>(
    `/players/${playerId}`,
  );
  return assertObjectPayload<{ deleted: boolean; player_id: number }>(data, `/players/${playerId}`);
}

function emptyPortrait(playerId: number): PlayerImageResponse {
  return {
    player_id: playerId,
    image_url: null,
    thumbnail_url: null,
    wikipedia_url: null,
  };
}

function sanitizeHttpsUrl(raw?: string): string | null {
  if (!raw) return null;
  return raw.startsWith('https://') ? raw : null;
}

export async function getPlayerImage(
  playerId: number,
  playerName?: string,
): Promise<PlayerImageResponse> {
  if (isDemoModeActive()) {
    const cleanName = playerName?.trim();
    if (!cleanName) return emptyPortrait(playerId);
    try {
      const encoded = encodeURIComponent(cleanName.replace(/\s+/g, '_'));
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encoded}`);
      if (!res.ok) return emptyPortrait(playerId);
      const summary = (await res.json()) as {
        thumbnail?: { source?: string };
        originalimage?: { source?: string };
        content_urls?: { desktop?: { page?: string } };
      };
      const thumb = sanitizeHttpsUrl(summary.thumbnail?.source);
      const original = sanitizeHttpsUrl(summary.originalimage?.source);
      const imageUrl = thumb ?? original;
      if (!imageUrl) return emptyPortrait(playerId);
      return {
        player_id: playerId,
        image_url: imageUrl,
        thumbnail_url: thumb ?? imageUrl,
        wikipedia_url: sanitizeHttpsUrl(summary.content_urls?.desktop?.page),
      };
    } catch {
      return emptyPortrait(playerId);
    }
  }

  try {
    const { data } = await httpClient.get<PlayerImageResponse>(`/players/${playerId}/image`);
    return assertObjectPayload<PlayerImageResponse>(data, `/players/${playerId}/image`);
  } catch {
    return emptyPortrait(playerId);
  }
}
