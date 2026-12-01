/**
 * Resolves official 700x700 transparent PNG player headshots (strCutout)
 * from TheSportsDB free public endpoint so player cards have zero photo background.
 */

const VERIFIED_CUTOUTS_BY_ID: Record<number, string> = {
  342229: 'https://r2.thesportsdb.com/images/media/player/cutout/cxrmkm1788114306.png', // Kylian Mbappé
  811779: 'https://r2.thesportsdb.com/images/media/player/cutout/2q9ahn1766335473.png', // João Neves
  581678: 'https://r2.thesportsdb.com/images/media/player/cutout/7idg7x1788113677.png', // Jude Bellingham
  743595: 'https://r2.thesportsdb.com/images/media/player/cutout/5m0p4g1766335194.png', // Désiré Doué
  50202: 'https://r2.thesportsdb.com/images/media/player/cutout/w94spe1726510018.png', // Raphinha
  937958: 'https://r2.thesportsdb.com/images/media/player/cutout/tynei31768321729.png', // Pau Cubarsí
};

interface SportsDbPlayerHit {
  strSport?: string | null;
  strCutout?: string | null;
  strRender?: string | null;
}

interface SportsDbSearchResponse {
  player?: SportsDbPlayerHit[] | null;
}

function sanitizeHttpsPng(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  return trimmed.startsWith('https://') ? trimmed : null;
}

function stripDiacritics(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

async function querySportsDbCutout(queryName: string): Promise<string | null> {
  const encoded = encodeURIComponent(queryName);
  const res = await fetch(
    `https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p=${encoded}`,
  );
  if (!res.ok) return null;
  const payload = (await res.json()) as SportsDbSearchResponse;
  if (!Array.isArray(payload.player)) return null;

  const soccerHit = payload.player.find(
    (item) => item.strSport === 'Soccer' && (item.strCutout || item.strRender),
  );
  if (!soccerHit) return null;
  return sanitizeHttpsPng(soccerHit.strCutout) ?? sanitizeHttpsPng(soccerHit.strRender);
}

export async function getPlayerCutoutUrl(
  playerId: number,
  playerName?: string,
): Promise<string | null> {
  const cachedById = VERIFIED_CUTOUTS_BY_ID[playerId];
  if (cachedById) return cachedById;

  const cleanName = playerName?.trim();
  if (!cleanName) return null;

  try {
    const direct = await querySportsDbCutout(cleanName);
    if (direct) return direct;

    const ascii = stripDiacritics(cleanName);
    if (ascii !== cleanName) {
      return await querySportsDbCutout(ascii);
    }
    return null;
  } catch {
    return null;
  }
}
