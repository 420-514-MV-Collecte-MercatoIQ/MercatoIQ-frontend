import { DEMO_CLUB_ROI, DEMO_SCOUTING_U23, DEMO_SUPER_SUBS } from '../../../shared/mocks/analyticsFixtures';
import { INITIAL_DEMO_PLAYERS } from '../../../shared/mocks/silverFixtures';
import type { SilverPlayer } from '../../../shared/types/domain.types';
import { formatCompactEur, formatRoiPercent } from '../../../shared/utils/formatters';
import { EUROPEAN_CLUBS_GEO, type EuropeanClubGeoProfile } from '../../europe-map/data/europeanClubsGeo';
import { buildPlayerScoutingProfile } from '../../players/utils/playerScoutingProfile';
import type { CopilotContextTarget } from '../context/ScoutingCopilotContext';

export interface CopilotReplyMetric {
  label: string;
  value: string;
}

export interface CopilotReplyLink {
  label: string;
  to: string;
}

export interface CopilotReply {
  text: string;
  metrics?: CopilotReplyMetric[];
  links?: CopilotReplyLink[];
}

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function findMentionedPlayers(
  q: string,
  target: CopilotContextTarget | null,
): SilverPlayer[] {
  const matches = INITIAL_DEMO_PLAYERS.filter((p) => {
    const full = normalizeText(p.player_name);
    const parts = full.split(/\s+/).filter((w) => w.length >= 4);
    return full.includes(q) || q.includes(full) || parts.some((part) => q.includes(part));
  });

  if (matches.length > 0) return matches;

  if (target?.type === 'player') {
    const found = INITIAL_DEMO_PLAYERS.find((p) => p.player_id === target.id);
    if (found) return [found];
    return [
      {
        player_id: target.id,
        player_name: target.name,
        market_valuations: [],
      },
    ];
  }
  return [];
}

function findMentionedClub(
  q: string,
  target: CopilotContextTarget | null,
): EuropeanClubGeoProfile | undefined {
  const matched = EUROPEAN_CLUBS_GEO.find((c) => {
    const normName = normalizeText(c.name);
    const normShort = normalizeText(c.shortName);
    return q.includes(normName) || (normShort.length >= 3 && q.includes(normShort));
  });
  if (matched) return matched;
  if (target?.type === 'club') {
    return EUROPEAN_CLUBS_GEO.find((c) => c.club_id === target.id);
  }
  return undefined;
}

function formatPlayerResponse(player: SilverPlayer, q: string, lang: string): CopilotReply {
  const profile = buildPlayerScoutingProfile(player);
  const isFr = lang === 'fr';
  const scouting = DEMO_SCOUTING_U23.find((s) => s.player_id === player.player_id);
  const valStr = formatCompactEur(player.current_market_value_eur, lang);

  if (/(terrain|pitch|surface|turf|grass|gazon|pelouse|sol)/.test(q)) {
    const surfaces = profile.terrainBreakdown
      .map((tb) => `${tb.surface} (${tb.rating}%)`)
      .join(' · ');
    return {
      text: isFr
        ? `${player.player_name} performe de manière optimale sur **${profile.preferredTerrain}**. Compatibilité mesurée : ${surfaces}.`
        : `${player.player_name} performs best on **${profile.preferredTerrain}**. Measured surface adaptability: ${surfaces}.`,
      metrics: profile.terrainBreakdown.slice(0, 3).map((tb) => ({
        label: tb.surface,
        value: `${tb.rating}/100`,
      })),
      links: [{ label: player.player_name, to: `/players/${player.player_id}` }],
    };
  }

  if (/(train|academy|formation|youth|centre|forme|origin|ecole|parcours)/.test(q)) {
    return {
      text: isFr
        ? `${player.player_name} a été formé à **${profile.trainedAt}**. Tactiquement, son système le plus joué est le **${profile.mostPlayedFormation}** (${profile.tacticalRole}), avec une alternative en **${profile.secondaryFormation}**.`
        : `${player.player_name} came through **${profile.trainedAt}**. Tactically, his most played system is **${profile.mostPlayedFormation}** (${profile.tacticalRole}), with secondary fluency in **${profile.secondaryFormation}**.`,
      metrics: [
        { label: isFr ? 'Académie' : 'Academy', value: profile.trainedAt },
        { label: isFr ? 'Formation' : 'Formation', value: profile.mostPlayedFormation },
        { label: isFr ? 'Expérience' : 'Experience', value: `${profile.yearsExperience} yrs / ${profile.seniorMatches} gms` },
      ],
      links: [{ label: player.player_name, to: `/players/${player.player_id}` }],
    };
  }

  if (/(skill|speed|sprint|fast|vitesse|point fort|atout|zone|position|heat)/.test(q)) {
    const topZone = profile.positioningZones[0];
    return {
      text: isFr
        ? `Atout signature de ${player.player_name} : **${profile.bestSkill}**. Zone d'activité principale : **${topZone?.zone}** (${topZone?.sharePct}% des actions), avec une vitesse de pointe de **${profile.topSprintKmh} km/h**.`
        : `${player.player_name}'s signature weapon is **${profile.bestSkill}**. Primary pitch corridor: **${topZone?.zone}** (${topZone?.sharePct}% action share), reaching **${profile.topSprintKmh} km/h** top sprint speed.`,
      metrics: [
        { label: isFr ? 'Vitesse max' : 'Top Speed', value: `${profile.topSprintKmh} km/h` },
        { label: isFr ? 'Zone clé' : 'Top Zone', value: `${topZone?.sharePct ?? 39}%` },
        { label: isFr ? 'Distance/90' : 'Distance/90', value: `${profile.distancePer90Km} km` },
      ],
      links: [{ label: player.player_name, to: `/players/${player.player_id}` }],
    };
  }

  return {
    text: isFr
      ? `Dossier recruteur pour **${player.player_name}** (${player.current_club?.club_name ?? 'Europe'}, ${profile.competitionLevel}) : formé à ${profile.trainedAt}, ${profile.yearsExperience} ans d'expérience senior (${profile.seniorMatches} matchs). Meilleur profil en ${profile.mostPlayedFormation} sur ${profile.preferredTerrain}. Atout clé : ${profile.bestSkill}.`
      : `Recruiter dossier for **${player.player_name}** (${player.current_club?.club_name ?? 'Europe'}, ${profile.competitionLevel}): trained at ${profile.trainedAt}, ${profile.yearsExperience} yrs senior experience (${profile.seniorMatches} caps). Best deployed in ${profile.mostPlayedFormation} on ${profile.preferredTerrain}. Signature edge: ${profile.bestSkill}.`,
    metrics: [
      { label: isFr ? 'Valeur marché' : 'Market Value', value: valStr },
      { label: isFr ? 'Formation' : 'Formation', value: profile.mostPlayedFormation },
      { label: isFr ? 'Vitesse max' : 'Top Speed', value: `${profile.topSprintKmh} km/h` },
      ...(scouting
        ? [{ label: isFr ? 'Ratio ML U23' : 'ML Fair Ratio', value: `${scouting.undervalue_ratio.toFixed(2)}x` }]
        : [{ label: isFr ? 'Matchs pro' : 'Senior Caps', value: String(profile.seniorMatches) }]),
    ],
    links: [{ label: player.player_name, to: `/players/${player.player_id}` }],
  };
}

function formatComparisonResponse(a: SilverPlayer, b: SilverPlayer, lang: string): CopilotReply {
  const pa = buildPlayerScoutingProfile(a);
  const pb = buildPlayerScoutingProfile(b);
  const isFr = lang === 'fr';
  return {
    text: isFr
      ? `Comparatif tactique **${a.player_name}** vs **${b.player_name}** : ${a.player_name} évolue principalement en **${pa.mostPlayedFormation}** (${pa.topSprintKmh} km/h, ${pa.seniorMatches} matchs, formé à ${pa.trainedAt}) tandis que ${b.player_name} brille en **${pb.mostPlayedFormation}** (${pb.topSprintKmh} km/h, ${pb.distancePer90Km} km/90, formé à ${pb.trainedAt}).`
      : `Tactical head-to-head **${a.player_name}** vs **${b.player_name}**: ${a.player_name} operates in **${pa.mostPlayedFormation}** (${pa.topSprintKmh} km/h, ${pa.seniorMatches} caps, trained at ${pa.trainedAt}), whereas ${b.player_name} excels in **${pb.mostPlayedFormation}** (${pb.topSprintKmh} km/h, ${pb.distancePer90Km} km/90, trained at ${pb.trainedAt}).`,
    metrics: [
      { label: a.player_name, value: `${pa.topSprintKmh} km/h · ${pa.mostPlayedFormation}` },
      { label: b.player_name, value: `${pb.topSprintKmh} km/h · ${pb.mostPlayedFormation}` },
    ],
    links: [
      { label: a.player_name, to: `/players/${a.player_id}` },
      { label: b.player_name, to: `/players/${b.player_id}` },
    ],
  };
}

function formatClubResponse(club: EuropeanClubGeoProfile, lang: string): CopilotReply {
  const isFr = lang === 'fr';
  const roi = DEMO_CLUB_ROI.find((r) => r.club_id === club.club_id);
  return {
    text: isFr
      ? `**${club.name}** (${club.city}, ${club.stadium}) évolue en **${club.primaryFormation}** / ${club.secondaryFormation} avec un style *${club.pressingStyle}* (PPDA ${club.ppda}, possession ${club.possessionPct}%). Pelouse : ${club.pitchSurface}. ADN recrutement : ${club.recruitmentProfile}.`
      : `**${club.name}** (${club.city}, ${club.stadium}) deploys **${club.primaryFormation}** / ${club.secondaryFormation} with *${club.pressingStyle}* (PPDA ${club.ppda}, ${club.possessionPct}% possession). Surface: ${club.pitchSurface}. Recruitment DNA: ${club.recruitmentProfile}.`,
    metrics: [
      { label: isFr ? 'Formation' : 'Formation', value: club.primaryFormation },
      { label: 'PPDA', value: String(club.ppda) },
      { label: isFr ? 'Index Académie' : 'Academy Index', value: `${club.academyOutputIndex}/100` },
      ...(roi ? [{ label: 'ROI', value: formatRoiPercent(roi.roi, lang) }] : []),
    ],
    links: [{ label: isFr ? 'Carte Europe' : 'Europe Map', to: '/europe-map' }],
  };
}

async function tryRemoteCopilot(
  prompt: string,
  target: CopilotContextTarget | null,
  lang: string,
): Promise<CopilotReply | null> {
  const remoteUrl = import.meta.env.VITE_AI_COPILOT_URL as string | undefined;
  if (!remoteUrl?.trim()) return null;
  try {
    const res = await fetch(remoteUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, target, lang }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<CopilotReply>;
    if (typeof data.text === 'string' && data.text.trim()) {
      return {
        text: data.text,
        metrics: Array.isArray(data.metrics) ? data.metrics : undefined,
        links: Array.isArray(data.links) ? data.links : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function generateCopilotReply(
  prompt: string,
  target: CopilotContextTarget | null,
  lang: string,
): Promise<CopilotReply> {
  const remote = await tryRemoteCopilot(prompt, target, lang);
  if (remote) return remote;

  const q = normalizeText(prompt);
  const isFr = lang === 'fr';

  const mentionedPlayers = findMentionedPlayers(q, target);
  if (mentionedPlayers.length >= 2) {
    return formatComparisonResponse(mentionedPlayers[0], mentionedPlayers[1], lang);
  }
  if (mentionedPlayers.length === 1) {
    return formatPlayerResponse(mentionedPlayers[0], q, lang);
  }

  const club = findMentionedClub(q, target);
  if (club) {
    return formatClubResponse(club, lang);
  }

  if (/(undervalue|gem|u23|sous-evalue|pepite|ml|scouting)/.test(q)) {
    const top = [...DEMO_SCOUTING_U23].sort((a, b) => b.undervalue_ratio - a.undervalue_ratio).slice(0, 3);
    return {
      text: isFr
        ? `Top 3 des pépites U23 sous-évaluées par notre modèle ML : **${top.map((p) => `${p.player_name} (${p.undervalue_ratio.toFixed(2)}x)`).join('**, **')}**.`
        : `Top 3 undervalued U23 targets flagged by our ML valuation model: **${top.map((p) => `${p.player_name} (${p.undervalue_ratio.toFixed(2)}x)`).join('**, **')}**.`,
      metrics: top.map((p) => ({
        label: p.player_name,
        value: `${formatCompactEur(p.estimated_value_eur, lang)} (${p.undervalue_ratio.toFixed(2)}x)`,
      })),
      links: [
        { label: isFr ? 'Scouting U23' : 'U23 Scouting', to: '/scouting' },
        ...top.slice(0, 2).map((p) => ({ label: p.player_name, to: `/players/${p.player_id}` })),
      ],
    };
  }

  if (/(super|sub|bench|remplacant)/.test(q)) {
    const topSubs = [...DEMO_SUPER_SUBS]
      .sort((a, b) => (b.super_sub_score ?? 0) - (a.super_sub_score ?? 0))
      .slice(0, 3);
    return {
      text: isFr
        ? `Meilleurs Super-Subs européens après la 70e minute : **${topSubs.map((s) => s.player_name).join('**, **')}**.`
        : `Highest-leverage Super-Subs across Europe after the 70th minute: **${topSubs.map((s) => s.player_name).join('**, **')}**.`,
      metrics: topSubs.map((s) => ({
        label: s.player_name,
        value: `${(s.sub_goal_contributions_per_90 ?? 0).toFixed(2)} G+A/90`,
      })),
      links: [{ label: 'Super-Subs', to: '/super-subs' }],
    };
  }

  return {
    text: isFr
      ? `Posez-moi une question précise sur un joueur (ex. *« Sur quel terrain et dans quelle formation excelle Kylian Mbappé ? »*), comparez deux profils (*« Compare Mbappé et Bellingham »*), ou interrogez-moi sur un club européen (ex. *« Analyse tactique du Bayer Leverkusen »*).`
      : `Ask me any niche scouting question on a player (e.g. *"What pitch surface, academy & formation does Kylian Mbappé excel in?"*), compare two targets (*"Compare Mbappé and Bellingham"*), or query any European club (e.g. *"Tactical profile for Arsenal FC"*).`,
    links: [
      { label: isFr ? 'Carte Europe' : 'Europe Map', to: '/europe-map' },
      { label: isFr ? 'Annuaire joueurs' : 'Players Directory', to: '/players' },
    ],
  };
}
