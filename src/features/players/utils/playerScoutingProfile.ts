import type { SilverPlayer } from '../../../shared/types/domain.types';
import { calculateAge } from '../../../shared/utils/formatters';

export interface ReplayKeyframe {
  t: number; // seconds from sequence start
  x: number; // 0..100 pitch length (left goal = 0, right goal = 100)
  y: number; // 0..100 pitch width (top touchline = 0, bottom = 100)
  ballX: number;
  ballY: number;
  speedKmh: number;
  zone: string;
  event?: string;
}

export interface PitchActorMarker {
  id: string;
  role: string;
  x: number;
  y: number;
}

export interface MatchReplaySequence {
  id: string;
  matchLabel: string;
  opponent: string;
  competition: string;
  date: string;
  minute: string;
  outcomeTag: string;
  xgImpact: string;
  durationSec: number;
  keyframes: ReplayKeyframe[];
  teammates: PitchActorMarker[];
  defenders: PitchActorMarker[];
  heatmapZones: Array<{ x: number; y: number; r: number; intensity: number }>;
}

export interface PositioningZoneShare {
  zone: string;
  sharePct: number;
  actionsPer90: number;
}

export interface TerrainAdaptability {
  surface: string;
  rating: number; // 0..100
}

export interface SituationalSplit {
  context: string;
  rating: string;
  outputPer90: string;
  note: string;
}

export interface GranularMetricItem {
  key: string;
  labelEn: string;
  labelFr: string;
  value: string;
  percentile: number;
}

export interface MatchFormPoint {
  opponent: string;
  rating: number;
  distanceKm: number;
  keyAction: string;
}

export interface PlayerPlayStyle {
  name: string;
  nameFr: string;
  tier: 'plus' | 'standard';
  category: 'scoring' | 'passing' | 'ballControl' | 'defending' | 'physical';
  descriptionEn: string;
  descriptionFr: string;
}

export interface PlayerOfficialCardProfile {
  overallRating: number;
  tier: 'icon' | 'gold' | 'emerald';
  positionCode: string;
  alternatePositions: string[];
  preferredFootCode: 'R' | 'L';
  skillMovesStars: number;
  faceStats: {
    pac: number;
    sho: number;
    pas: number;
    dri: number;
    def: number;
    phy: number;
  };
  playStyles: PlayerPlayStyle[];
}

export interface PlayerScoutingProfile {
  playerId: number;
  mostPlayedFormation: string;
  secondaryFormation: string;
  tacticalRole: string;
  secondaryPositions: string[];
  trainedAt: string;
  preferredTerrain: string;
  terrainBreakdown: TerrainAdaptability[];
  competitionLevel: string;
  yearsExperience: number;
  seniorMatches: number;
  careerMinutes: number;
  bestSkill: string;
  secondarySkill: string;
  weakFootStars: number;
  topSprintKmh: number;
  distancePer90Km: number;
  cardProfile: PlayerOfficialCardProfile;
  positioningZones: PositioningZoneShare[];
  percentiles: Array<{ axis: string; score: number }>;
  granularMetrics: GranularMetricItem[];
  situationalSplits: SituationalSplit[];
  recentForm: MatchFormPoint[];
  replays: MatchReplaySequence[];
}

function createReplay(
  id: string,
  opponent: string,
  competition: string,
  date: string,
  minute: string,
  outcomeTag: string,
  xgImpact: string,
  keyframes: ReplayKeyframe[],
  heatmapZones: Array<{ x: number; y: number; r: number; intensity: number }>,
): MatchReplaySequence {
  return {
    id,
    matchLabel: `vs ${opponent}`,
    opponent,
    competition,
    date,
    minute,
    outcomeTag,
    xgImpact,
    durationSec: keyframes[keyframes.length - 1]?.t ?? 12,
    keyframes,
    teammates: [
      { id: 't1', role: 'CF', x: 78, y: 46 },
      { id: 't2', role: 'RW', x: 74, y: 78 },
      { id: 't3', role: 'CM', x: 56, y: 42 },
      { id: 't4', role: 'LB', x: 46, y: 16 },
    ],
    defenders: [
      { id: 'd1', role: 'RB', x: 71, y: 24 },
      { id: 'd2', role: 'CB', x: 82, y: 42 },
      { id: 'd3', role: 'CB', x: 84, y: 58 },
      { id: 'd4', role: 'DM', x: 64, y: 38 },
      { id: 'gk', role: 'GK', x: 96, y: 50 },
    ],
    heatmapZones,
  };
}

const CURATED_PROFILES: Record<number, Omit<PlayerScoutingProfile, 'playerId'>> = {
  342229: {
    mostPlayedFormation: '4-3-3',
    secondaryFormation: '4-4-2 Transition',
    tacticalRole: 'Inside Forward · Half-Space Runner',
    secondaryPositions: ['Left Winger', 'Centre-Forward'],
    trainedAt: 'INF Clairefontaine & AS Monaco Academy',
    preferredTerrain: 'Fast Wet Hybrid Natural Grass (Santiago Bernabéu / UCL)',
    terrainBreakdown: [
      { surface: 'Hybrid Natural (Wet)', rating: 98 },
      { surface: 'Hybrid GrassMaster', rating: 95 },
      { surface: 'Heavy Winter Pitch', rating: 86 },
      { surface: 'Compact Dry Turf', rating: 91 },
    ],
    competitionLevel: 'Tier 1 Elite · LaLiga & UEFA Champions League',
    yearsExperience: 9,
    seniorMatches: 412,
    careerMinutes: 33480,
    bestSkill: 'Explosive Left-Half-Space Separation & Near-Post Finish',
    secondarySkill: 'Back-Shoulder Offside Trap Timing (36.4 km/h)',
    weakFootStars: 4,
    topSprintKmh: 36.4,
    distancePer90Km: 9.8,
    cardProfile: {
      overallRating: 91,
      tier: 'icon',
      positionCode: 'ST',
      alternatePositions: ['LW', 'LM'],
      preferredFootCode: 'R',
      skillMovesStars: 5,
      faceStats: { pac: 97, sho: 90, pas: 80, dri: 92, def: 36, phy: 78 },
      playStyles: [
        {
          name: 'Quick Step+',
          nameFr: 'Foulée Rapide+',
          tier: 'plus',
          category: 'physical',
          descriptionEn: 'Explosive first-step acceleration from standing or jogging starts (36.4 km/h peak).',
          descriptionFr: 'Accélération explosive sur les premiers mètres dès la prise de balle (pointe à 36,4 km/h).',
        },
        {
          name: 'Rapid+',
          nameFr: 'Rapide+',
          tier: 'plus',
          category: 'ballControl',
          descriptionEn: 'Minimal touch-speed loss when knocking the ball into open half-space lanes.',
          descriptionFr: 'Maintien maximal de la vitesse en conduite longue dans les demi-espaces.',
        },
        {
          name: 'Finesse Shot',
          nameFr: 'Tir en Finesse',
          tier: 'standard',
          category: 'scoring',
          descriptionEn: 'High-curl side-foot finishing from Zone 14L into the far or near corner.',
          descriptionFr: 'Frappes enroulées à fort effet depuis le demi-espace gauche.',
        },
        {
          name: 'Trivela',
          nameFr: 'Extérieur du Pied',
          tier: 'standard',
          category: 'passing',
          descriptionEn: 'Outside-boot driven finishes and switches across the penalty area.',
          descriptionFr: 'Frappes et renversements de l’extérieur du pied droit.',
        },
        {
          name: 'Flair',
          nameFr: 'Flair',
          tier: 'standard',
          category: 'ballControl',
          descriptionEn: '5-star stepovers, elasticos, and improvised tight-angle touches.',
          descriptionFr: 'Gestes techniques 5 étoiles et feintes de corps imprévisibles en 1c1.',
        },
      ],
    },
    positioningZones: [
      { zone: 'Left Half-Space (Zone 14L)', sharePct: 41, actionsPer90: 18.4 },
      { zone: 'Left Touchline Corridor', sharePct: 24, actionsPer90: 11.2 },
      { zone: 'Central Penalty Box', sharePct: 21, actionsPer90: 9.6 },
      { zone: 'Central Pivot Drop', sharePct: 9, actionsPer90: 4.1 },
      { zone: 'Right Channel Drift', sharePct: 5, actionsPer90: 2.3 },
    ],
    percentiles: [
      { axis: 'Pace', score: 99 },
      { axis: 'Carrying', score: 97 },
      { axis: 'Finishing', score: 96 },
      { axis: 'Progression', score: 88 },
      { axis: 'Tactical IQ', score: 91 },
      { axis: 'Pressing', score: 68 },
    ],
    granularMetrics: [
      { key: 'xg90', labelEn: 'Non-Pen xG / 90', labelFr: 'xG hors pén. / 90', value: '0.78', percentile: 98 },
      { key: 'xa90', labelEn: 'Expected Assists / 90', labelFr: 'xA / 90', value: '0.31', percentile: 91 },
      { key: 'progCarries', labelEn: 'Prog. Carries / 90', labelFr: 'Conduites prog. / 90', value: '6.9', percentile: 97 },
      { key: 'boxTouches', labelEn: 'Penalty Box Touches / 90', labelFr: 'Touches surface / 90', value: '9.4', percentile: 98 },
      { key: 'sca90', labelEn: 'Shot-Creating Actions / 90', labelFr: 'Actions de tir / 90', value: '5.8', percentile: 95 },
      { key: 'lineBreaks', labelEn: 'Behind-Line Runs / 90', labelFr: 'Appels dos défense / 90', value: '11.2', percentile: 99 },
      { key: 'topSpeed', labelEn: 'Peak Sprint Speed', labelFr: 'Vitesse de pointe', value: '36.4 km/h', percentile: 99 },
      { key: 'hiSprints', labelEn: 'High-Int. Sprints / 90', labelFr: 'Sprints haute int. / 90', value: '31.5', percentile: 96 },
      { key: 'dist90', labelEn: 'Distance Covered / 90', labelFr: 'Distance / 90', value: '9.8 km', percentile: 64 },
      { key: 'dribbleSucc', labelEn: '1v1 Take-On Success', labelFr: 'Réussite 1c1', value: '57.4%', percentile: 90 },
      { key: 'pressRes', labelEn: 'Press Resistance Rate', labelFr: 'Résistance pressing', value: '82.1%', percentile: 87 },
      { key: 'duelWin', labelEn: 'Offensive Duels Won', labelFr: 'Duels off. gagnés', value: '54.8%', percentile: 84 },
    ],
    situationalSplits: [
      { context: 'vs Top-6 Opponents', rating: '8.3', outputPer90: '1.08 G+A/90', note: 'Elevates sprint output against high lines' },
      { context: 'Under High Press (PPDA < 9)', rating: '8.1', outputPer90: '0.94 G+A/90', note: 'Exploits open space behind pressing FBs' },
      { context: 'Home vs Away', rating: '8.4 / 7.8', outputPer90: '1.15 / 0.86', note: 'Lethal cutbacks in wet Bernabéu conditions' },
    ],
    recentForm: [
      { opponent: 'Man City', rating: 8.9, distanceKm: 10.1, keyAction: 'Hat-trick · 4 behind-line sprints' },
      { opponent: 'Atlético', rating: 7.8, distanceKm: 9.6, keyAction: 'Goal · 6 prog. carries' },
      { opponent: 'Leganés', rating: 8.2, distanceKm: 9.4, keyAction: '2 Goals · 34.9 km/h burst' },
      { opponent: 'Osasuna', rating: 7.4, distanceKm: 9.7, keyAction: 'Goal · 8 box touches' },
      { opponent: 'Dortmund', rating: 8.1, distanceKm: 10.2, keyAction: 'Assist · 7 SCA' },
    ],
    replays: [
      createReplay(
        'mbappe-mci',
        'Manchester City',
        'UEFA Champions League',
        '2025-02-19',
        "33'",
        'Goal · Half-Space Cutback',
        '0.49 xG',
        [
          { t: 0, x: 42, y: 20, ballX: 38, ballY: 36, speedKmh: 16.4, zone: 'Left Touchline', event: 'Checks away from RB' },
          { t: 2.5, x: 56, y: 22, ballX: 54, ballY: 26, speedKmh: 28.8, zone: 'Middle Third', event: 'Receives diagonal switch' },
          { t: 5.0, x: 70, y: 26, ballX: 71, ballY: 27, speedKmh: 35.1, zone: 'Left Half-Space', event: '1v1 acceleration past defender' },
          { t: 7.5, x: 83, y: 34, ballX: 84, ballY: 35, speedKmh: 36.4, zone: 'Zone 14L Entry', event: 'Peak sprint 36.4 km/h into box' },
          { t: 10.0, x: 89, y: 40, ballX: 98, ballY: 47, speedKmh: 21.0, zone: 'Penalty Box', event: 'Near-post curler scored (0.49 xG)' },
        ],
        [
          { x: 64, y: 24, r: 16, intensity: 0.55 },
          { x: 78, y: 31, r: 22, intensity: 0.85 },
          { x: 88, y: 42, r: 18, intensity: 0.75 },
        ],
      ),
      createReplay(
        'mbappe-atm',
        'Atlético Madrid',
        'LaLiga',
        '2025-02-08',
        "50'",
        'Goal · Second-Ball Rebound',
        '0.56 xG',
        [
          { t: 0, x: 58, y: 44, ballX: 62, ballY: 74, speedKmh: 12.8, zone: 'Central Channel', event: 'Holds blind-side CB line' },
          { t: 3.0, x: 73, y: 49, ballX: 76, ballY: 66, speedKmh: 27.4, zone: 'Edge of Box', event: 'Peels off back shoulder' },
          { t: 6.0, x: 86, y: 47, ballX: 89, ballY: 54, speedKmh: 31.2, zone: 'Six-Yard Line', event: 'Attacks cutback corridor' },
          { t: 9.0, x: 92, y: 50, ballX: 98, ballY: 51, speedKmh: 18.6, zone: 'Goal Area', event: 'First-time finish inside post' },
        ],
        [
          { x: 74, y: 48, r: 18, intensity: 0.65 },
          { x: 90, y: 50, r: 20, intensity: 0.9 },
        ],
      ),
      createReplay(
        'mbappe-bvb',
        'Borussia Dortmund',
        'UEFA Champions League',
        '2024-10-22',
        "62'",
        'Assist · Byline Pullback',
        '0.38 xA',
        [
          { t: 0, x: 48, y: 18, ballX: 46, ballY: 34, speedKmh: 18.2, zone: 'Left Wing', event: 'Holds width on touchline' },
          { t: 3.0, x: 68, y: 15, ballX: 69, ballY: 16, speedKmh: 33.9, zone: 'Wide Final Third', event: 'Progressive carry down flank' },
          { t: 6.0, x: 88, y: 17, ballX: 89, ballY: 18, speedKmh: 34.7, zone: 'Byline', event: 'Beats tracking wingback' },
          { t: 9.0, x: 91, y: 24, ballX: 85, ballY: 47, speedKmh: 15.5, zone: 'Cutback Zone', event: 'Driven square pullback (0.38 xA)' },
        ],
        [
          { x: 66, y: 17, r: 18, intensity: 0.7 },
          { x: 88, y: 20, r: 22, intensity: 0.85 },
        ],
      ),
    ],
  },
  811779: {
    mostPlayedFormation: '4-3-3',
    secondaryFormation: '3-2-5 (Build-Up)',
    tacticalRole: 'Tempo Controller · Press-Resistant #8/#6',
    secondaryPositions: ['Defensive Midfield', 'Right Mezzala'],
    trainedAt: 'SL Benfica Campus (Seixal)',
    preferredTerrain: 'Short-Cut AirFibr Hybrid Grass (Fast Ball Roll)',
    terrainBreakdown: [
      { surface: 'AirFibr Hybrid Grass', rating: 97 },
      { surface: 'Hybrid Natural (Wet)', rating: 94 },
      { surface: 'Heavy Winter Pitch', rating: 88 },
      { surface: 'Compact Dry Turf', rating: 92 },
    ],
    competitionLevel: 'Tier 1 Elite · Ligue 1 & UEFA Champions League',
    yearsExperience: 4,
    seniorMatches: 124,
    careerMinutes: 9820,
    bestSkill: '360° Press Escape & Forward Line-Breaking Through-Passes',
    secondarySkill: 'Counter-Pressing Ball Recoveries (< 5s)',
    weakFootStars: 4,
    topSprintKmh: 32.1,
    distancePer90Km: 12.2,
    cardProfile: {
      overallRating: 86,
      tier: 'emerald',
      positionCode: 'CM',
      alternatePositions: ['CDM'],
      preferredFootCode: 'R',
      skillMovesStars: 4,
      faceStats: { pac: 78, sho: 74, pas: 86, dri: 87, def: 83, phy: 84 },
      playStyles: [
        {
          name: 'Press Proven+',
          nameFr: 'Anti-Pressing+',
          tier: 'plus',
          category: 'ballControl',
          descriptionEn: 'Shields the ball under 2–3 man pressure with 360° close-control turns.',
          descriptionFr: 'Protection de balle d’élite sous pressing multiple avec pivots à 360°.',
        },
        {
          name: 'Relentless+',
          nameFr: 'Infatigable+',
          tier: 'plus',
          category: 'physical',
          descriptionEn: 'Covers 12.2 km/90 while sustaining late-match counter-pressing intensity.',
          descriptionFr: '12,2 km/90 avec une intensité de contre-pressing intacte en fin de match.',
        },
        {
          name: 'Incisive Pass',
          nameFr: 'Passe Incisive',
          tier: 'standard',
          category: 'passing',
          descriptionEn: 'Disguised vertical through-balls splitting compact midfield blocks.',
          descriptionFr: 'Passes verticales masquées cassant deux lignes adverses.',
        },
        {
          name: 'Intercept',
          nameFr: 'Interception',
          tier: 'standard',
          category: 'defending',
          descriptionEn: 'Anticipates central passing lanes to trigger 5-second transitions.',
          descriptionFr: 'Lecture anticipée des lignes de passe pour déclencher la transition.',
        },
      ],
    },
    positioningZones: [
      { zone: 'Central Build-Up Engine (Zone 8)', sharePct: 44, actionsPer90: 36.5 },
      { zone: 'Right Half-Space Pocket', sharePct: 24, actionsPer90: 19.8 },
      { zone: 'Defensive Screen (Zone 6)', sharePct: 19, actionsPer90: 15.2 },
      { zone: 'Left Link Corridor', sharePct: 8, actionsPer90: 6.4 },
      { zone: 'Late Box Arrival (Zone 14)', sharePct: 5, actionsPer90: 4.0 },
    ],
    percentiles: [
      { axis: 'Progression', score: 96 },
      { axis: 'Pressing', score: 95 },
      { axis: 'Tactical IQ', score: 97 },
      { axis: 'Carrying', score: 91 },
      { axis: 'Pace', score: 78 },
      { axis: 'Finishing', score: 72 },
    ],
    granularMetrics: [
      { key: 'progPass', labelEn: 'Prog. Passes / 90', labelFr: 'Passes prog. / 90', value: '9.8', percentile: 97 },
      { key: 'pressRec', labelEn: 'Ball Recoveries / 90', labelFr: 'Récupérations / 90', value: '8.6', percentile: 96 },
      { key: 'pressRes', labelEn: 'Press Resistance Rate', labelFr: 'Résistance pressing', value: '91.4%', percentile: 98 },
      { key: 'lineBreakPass', labelEn: 'Line-Breaking Passes / 90', labelFr: 'Passes cassant lignes / 90', value: '12.4', percentile: 96 },
      { key: 'dist90', labelEn: 'Distance Covered / 90', labelFr: 'Distance / 90', value: '12.2 km', percentile: 98 },
      { key: 'xa90', labelEn: 'Expected Assists / 90', labelFr: 'xA / 90', value: '0.24', percentile: 87 },
      { key: 'progCarries', labelEn: 'Prog. Carries / 90', labelFr: 'Conduites prog. / 90', value: '4.1', percentile: 89 },
      { key: 'tacklesInt', labelEn: 'Tackles + Interceptions / 90', labelFr: 'Tacles + Int. / 90', value: '4.9', percentile: 93 },
      { key: 'passAcc', labelEn: 'Pass Completion Under Press', labelFr: 'Précision sous pressing', value: '89.7%', percentile: 95 },
      { key: 'aerialWin', labelEn: 'Aerial Duel Win %', labelFr: 'Duels aériens gagnés', value: '61.2%', percentile: 84 },
      { key: 'sca90', labelEn: 'Shot-Creating Actions / 90', labelFr: 'Actions de tir / 90', value: '4.3', percentile: 86 },
      { key: 'topSpeed', labelEn: 'Peak Sprint Speed', labelFr: 'Vitesse de pointe', value: '32.1 km/h', percentile: 74 },
    ],
    situationalSplits: [
      { context: 'vs High-Pressing UCL Sides', rating: '8.4', outputPer90: '92.1% pass acc.', note: 'Dictates build-up under dual-striker traps' },
      { context: 'Transition Defense', rating: '8.2', outputPer90: '8.9 recoveries/90', note: 'Wins first bounce after lost possession' },
      { context: 'Late Match (70–90 min)', rating: '8.5', outputPer90: '12.5 km pace', note: 'Zero aerobic drop-off in final 20 minutes' },
    ],
    recentForm: [
      { opponent: 'Man City', rating: 8.7, distanceKm: 12.6, keyAction: 'Goal · 7 interceptions' },
      { opponent: 'Stuttgart', rating: 8.1, distanceKm: 12.1, keyAction: '11 prog. passes' },
      { opponent: 'Monaco', rating: 8.0, distanceKm: 11.9, keyAction: '93% pass retention' },
      { opponent: 'Lyon', rating: 7.9, distanceKm: 12.3, keyAction: 'Assist · 9 recoveries' },
      { opponent: 'Arsenal', rating: 7.6, distanceKm: 12.4, keyAction: '14 progressive actions' },
    ],
    replays: [
      createReplay(
        'neves-mci',
        'Manchester City',
        'UEFA Champions League',
        '2025-01-22',
        "78'",
        'Goal · Late Box Arrival',
        '0.31 xG',
        [
          { t: 0, x: 42, y: 54, ballX: 38, ballY: 48, speedKmh: 15.1, zone: 'Build-Up Base', event: 'Screens pivot & scans space' },
          { t: 3.0, x: 58, y: 58, ballX: 64, ballY: 24, speedKmh: 24.4, zone: 'Right Mezzala Lane', event: 'Sprints through open central gap' },
          { t: 6.0, x: 78, y: 55, ballX: 84, ballY: 22, speedKmh: 29.8, zone: 'Zone 14 Edge', event: 'Attacks blind side behind 6' },
          { t: 9.0, x: 91, y: 53, ballX: 98, ballY: 48, speedKmh: 22.0, zone: 'Six-Yard Box', event: 'Diving header from free-kick cross' },
        ],
        [
          { x: 48, y: 55, r: 22, intensity: 0.78 },
          { x: 78, y: 54, r: 18, intensity: 0.72 },
        ],
      ),
      createReplay(
        'neves-vfb',
        'VfB Stuttgart',
        'UEFA Champions League',
        '2025-01-29',
        "41'",
        'Line Break · 360° Turn',
        '0.29 xThreat',
        [
          { t: 0, x: 34, y: 46, ballX: 28, ballY: 42, speedKmh: 11.4, zone: 'Defensive Third', event: 'Drops between CBs under pressure' },
          { t: 2.5, x: 39, y: 48, ballX: 40, ballY: 48, speedKmh: 19.6, zone: 'Pivot Zone', event: 'One-touch spin past two pressers' },
          { t: 5.5, x: 52, y: 43, ballX: 74, ballY: 22, speedKmh: 21.8, zone: 'Middle Third', event: 'Through-ball splitting fullback gap' },
        ],
        [
          { x: 40, y: 47, r: 24, intensity: 0.9 },
          { x: 64, y: 34, r: 16, intensity: 0.55 },
        ],
      ),
      createReplay(
        'neves-asm',
        'AS Monaco',
        'Ligue 1',
        '2025-02-07',
        "67'",
        'Recovery · Counter-Press',
        '+0.24 xGChain',
        [
          { t: 0, x: 62, y: 66, ballX: 66, ballY: 72, speedKmh: 18.0, zone: 'Right Half-Space', event: 'Initiates immediate press after turnover' },
          { t: 2.5, x: 67, y: 69, ballX: 67, ballY: 69, speedKmh: 28.1, zone: 'Right Touchline', event: 'Clean sliding interception' },
          { t: 5.5, x: 70, y: 60, ballX: 84, ballY: 50, speedKmh: 17.5, zone: 'Final Third', event: 'First-time diagonal release to striker' },
        ],
        [
          { x: 66, y: 67, r: 22, intensity: 0.85 },
        ],
      ),
    ],
  },
  581678: {
    mostPlayedFormation: '4-4-2 Diamond',
    secondaryFormation: '4-2-3-1',
    tacticalRole: 'Box-Crashing #10 · Two-Way Creator',
    secondaryPositions: ['Central Midfield', 'False 9'],
    trainedAt: 'Birmingham City Academy (Wast Hills)',
    preferredTerrain: 'Desso Hybrid & Heavy Premier/UCL Turf',
    terrainBreakdown: [
      { surface: 'Hybrid Natural (Wet)', rating: 96 },
      { surface: 'Heavy Winter Pitch', rating: 95 },
      { surface: 'Hybrid GrassMaster', rating: 97 },
      { surface: 'Compact Dry Turf', rating: 92 },
    ],
    competitionLevel: 'Tier 1 Elite · LaLiga & UEFA Champions League',
    yearsExperience: 6,
    seniorMatches: 268,
    careerMinutes: 21940,
    bestSkill: 'Delayed Box Arrivals & Tight-Space Shielding',
    secondarySkill: 'Clutch Late-Match Decisions (80+ min)',
    weakFootStars: 4,
    topSprintKmh: 33.4,
    distancePer90Km: 11.3,
    cardProfile: {
      overallRating: 90,
      tier: 'gold',
      positionCode: 'CAM',
      alternatePositions: ['CM', 'CF'],
      preferredFootCode: 'R',
      skillMovesStars: 4,
      faceStats: { pac: 82, sho: 87, pas: 85, dri: 90, def: 78, phy: 85 },
      playStyles: [
        {
          name: 'Technical+',
          nameFr: 'Technique+',
          tier: 'plus',
          category: 'ballControl',
          descriptionEn: 'Controlled sprint-dribbling through crowded Zone 14 pockets.',
          descriptionFr: 'Conduite contrôlée à haute vitesse dans les petits espaces de la Zone 14.',
        },
        {
          name: 'Relentless',
          nameFr: 'Infatigable',
          tier: 'standard',
          category: 'physical',
          descriptionEn: 'Box-to-box engine driving late 80+ minute penalty-box arrivals.',
          descriptionFr: 'Volume box-to-box soutenant les projections tardives dans la surface.',
        },
        {
          name: 'Power Shot',
          nameFr: 'Frappe Puissante',
          tier: 'standard',
          category: 'scoring',
          descriptionEn: 'Clean-strike edge-of-box finishing off delayed shadow runs.',
          descriptionFr: 'Frappes lourdes à l’entrée de la surface sur appels en retrait.',
        },
        {
          name: 'Slide Tackle',
          nameFr: 'Tacle Glissé',
          tier: 'standard',
          category: 'defending',
          descriptionEn: 'High-recovery duels in midfield transitions.',
          descriptionFr: 'Duels et récupérations propres lors des transitions défensives.',
        },
      ],
    },
    positioningZones: [
      { zone: 'Zone 14 / Attacking Pocket', sharePct: 37, actionsPer90: 21.6 },
      { zone: 'Left Mezzala Progression', sharePct: 29, actionsPer90: 17.2 },
      { zone: 'Penalty Spot Shadow Run', sharePct: 18, actionsPer90: 10.4 },
      { zone: 'Central Midfield Screen', sharePct: 11, actionsPer90: 6.5 },
      { zone: 'Right Half-Space', sharePct: 5, actionsPer90: 2.9 },
    ],
    percentiles: [
      { axis: 'Tactical IQ', score: 96 },
      { axis: 'Carrying', score: 94 },
      { axis: 'Finishing', score: 92 },
      { axis: 'Progression', score: 90 },
      { axis: 'Pressing', score: 89 },
      { axis: 'Pace', score: 84 },
    ],
    granularMetrics: [
      { key: 'xg90', labelEn: 'Non-Pen xG / 90', labelFr: 'xG hors pén. / 90', value: '0.46', percentile: 95 },
      { key: 'xa90', labelEn: 'Expected Assists / 90', labelFr: 'xA / 90', value: '0.29', percentile: 92 },
      { key: 'progCarries', labelEn: 'Prog. Carries / 90', labelFr: 'Conduites prog. / 90', value: '4.8', percentile: 91 },
      { key: 'boxTouches', labelEn: 'Penalty Box Touches / 90', labelFr: 'Touches surface / 90', value: '6.7', percentile: 94 },
      { key: 'sca90', labelEn: 'Shot-Creating Actions / 90', labelFr: 'Actions de tir / 90', value: '4.9', percentile: 91 },
      { key: 'pressures', labelEn: 'Final-Third Pressures / 90', labelFr: 'Pressings dernier tiers / 90', value: '22.4', percentile: 90 },
      { key: 'dist90', labelEn: 'Distance Covered / 90', labelFr: 'Distance / 90', value: '11.3 km', percentile: 91 },
      { key: 'topSpeed', labelEn: 'Peak Sprint Speed', labelFr: 'Vitesse de pointe', value: '33.4 km/h', percentile: 83 },
      { key: 'duelWin', labelEn: 'Ground Duels Won', labelFr: 'Duels au sol gagnés', value: '59.4%', percentile: 92 },
      { key: 'aerialWin', labelEn: 'Aerial Duel Win %', labelFr: 'Duels aériens gagnés', value: '63.0%', percentile: 91 },
      { key: 'pressRes', labelEn: 'Press Resistance Rate', labelFr: 'Résistance pressing', value: '86.5%', percentile: 90 },
      { key: 'foulsDrawn', labelEn: 'Fouls Won in Final 3rd / 90', labelFr: 'Fautes subies / 90', value: '3.1', percentile: 96 },
    ],
    situationalSplits: [
      { context: 'vs Top-6 Opponents', rating: '8.4', outputPer90: '0.88 G+A/90', note: 'Physical dominance between CB and DM lines' },
      { context: '80+ Minute Clutch Split', rating: '8.9', outputPer90: '0.62 G/90 eq.', note: 'Outruns fatigued backlines late' },
      { context: 'Tight Low Blocks', rating: '8.1', outputPer90: '6.9 box touches', note: 'Header threat + one-touch wall passes' },
    ],
    recentForm: [
      { opponent: 'Man City', rating: 8.6, distanceKm: 11.8, keyAction: '90+2 Winner · 11.8 km' },
      { opponent: 'Atlético', rating: 7.7, distanceKm: 11.4, keyAction: '10/13 duels won' },
      { opponent: 'Girona', rating: 8.2, distanceKm: 11.0, keyAction: 'Goal · 5 key passes' },
      { opponent: 'Valencia', rating: 8.0, distanceKm: 11.2, keyAction: 'Goal + Assist' },
      { opponent: 'Milan', rating: 7.5, distanceKm: 11.5, keyAction: '6 progressive carries' },
    ],
    replays: [
      createReplay(
        'bellingham-mci',
        'Manchester City',
        'UEFA Champions League',
        '2025-02-11',
        "90+2'",
        'Goal · Stoppage-Time Box Crash',
        '0.64 xG',
        [
          { t: 0, x: 54, y: 46, ballX: 72, ballY: 22, speedKmh: 19.5, zone: 'Middle Third', event: 'Trails counter behind forward line' },
          { t: 3.0, x: 74, y: 48, ballX: 85, ballY: 26, speedKmh: 31.6, zone: 'Zone 14', event: 'Accelerates as GK commits' },
          { t: 6.0, x: 91, y: 50, ballX: 90, ballY: 46, speedKmh: 28.4, zone: 'Six-Yard Line', event: 'Anticipates lobbed rebound trajectory' },
          { t: 8.5, x: 96, y: 51, ballX: 98, ballY: 50, speedKmh: 16.0, zone: 'Goal Mouth', event: 'Clinical tap-in winner (90+2)' },
        ],
        [
          { x: 68, y: 47, r: 20, intensity: 0.7 },
          { x: 92, y: 50, r: 22, intensity: 0.95 },
        ],
      ),
      createReplay(
        'bellingham-gir',
        'Girona FC',
        'LaLiga',
        '2025-02-23',
        "54'",
        'Goal · Left-Foot Pocket Strike',
        '0.35 xG',
        [
          { t: 0, x: 58, y: 34, ballX: 54, ballY: 28, speedKmh: 15.0, zone: 'Left Mezzala', event: 'Checks back between lines' },
          { t: 3.0, x: 69, y: 39, ballX: 70, ballY: 40, speedKmh: 24.5, zone: 'Pocket 14L', event: 'Shields CB on half-turn' },
          { t: 6.0, x: 83, y: 43, ballX: 98, ballY: 46, speedKmh: 21.0, zone: 'Penalty Box', event: 'Quick-release finish inside far post' },
        ],
        [
          { x: 70, y: 39, r: 20, intensity: 0.85 },
          { x: 84, y: 44, r: 16, intensity: 0.72 },
        ],
      ),
      createReplay(
        'bellingham-val',
        'Valencia CF',
        'LaLiga',
        '2025-01-03',
        "90+5'",
        'Goal · Press Trap + Finish',
        '0.44 xG',
        [
          { t: 0, x: 62, y: 42, ballX: 68, ballY: 44, speedKmh: 20.4, zone: 'Central Press', event: 'Pressures back-pass trigger' },
          { t: 3.0, x: 77, y: 46, ballX: 79, ballY: 47, speedKmh: 30.8, zone: 'Edge of Box', event: 'Intercepts & carries 1v1' },
          { t: 6.0, x: 87, y: 49, ballX: 98, ballY: 53, speedKmh: 22.1, zone: 'Penalty Spot', event: 'Composed side-foot finish' },
        ],
        [
          { x: 76, y: 46, r: 22, intensity: 0.88 },
        ],
      ),
    ],
  },
};

function buildGenericProfile(player: SilverPlayer): PlayerScoutingProfile {
  const pos = (player.position || 'Midfield').toLowerCase();
  const age = calculateAge(player.date_of_birth) ?? 22;
  const yearsExp = Math.max(1, age - 17);
  const seed = (player.player_id % 17) / 17;

  const isAttacker = pos.includes('attack') || pos.includes('forward');
  const isDefender = pos.includes('defend') || pos.includes('back');
  const isKeeper = pos.includes('goal');

  const formation = isDefender ? '3-4-2-1' : isAttacker ? '4-3-3' : '4-2-3-1';
  const role = isKeeper
    ? 'Sweeper Keeper · Distribution Hub'
    : isDefender
      ? 'Ball-Playing Progressive Defender'
      : isAttacker
        ? 'Vertical Channel Forward'
        : 'Progressive Two-Way Midfielder';

  const bestSkill = isKeeper
    ? 'Sweeper Reactions & First-Phase Diagonal Throws'
    : isDefender
      ? '1v1 Recovery Speed & Line-Breaking Passing'
      : isAttacker
        ? 'Half-Space Separation & High-xG Box Movement'
        : 'Press Resistance & Forward Carry Progression';

  const percentiles = isDefender
    ? [
        { axis: 'Progression', score: Math.round(78 + seed * 18) },
        { axis: 'Pressing', score: Math.round(74 + seed * 18) },
        { axis: 'Tactical IQ', score: Math.round(80 + seed * 16) },
        { axis: 'Carrying', score: Math.round(72 + seed * 20) },
        { axis: 'Pace', score: Math.round(71 + seed * 18) },
        { axis: 'Finishing', score: 42 },
      ]
    : isAttacker
      ? [
          { axis: 'Pace', score: Math.round(82 + seed * 15) },
          { axis: 'Carrying', score: Math.round(81 + seed * 16) },
          { axis: 'Finishing', score: Math.round(79 + seed * 17) },
          { axis: 'Progression', score: Math.round(72 + seed * 18) },
          { axis: 'Tactical IQ', score: Math.round(76 + seed * 15) },
          { axis: 'Pressing', score: Math.round(69 + seed * 20) },
        ]
      : [
          { axis: 'Progression', score: Math.round(81 + seed * 16) },
          { axis: 'Tactical IQ', score: Math.round(80 + seed * 16) },
          { axis: 'Carrying', score: Math.round(78 + seed * 17) },
          { axis: 'Pressing', score: Math.round(77 + seed * 18) },
          { axis: 'Pace', score: Math.round(70 + seed * 18) },
          { axis: 'Finishing', score: Math.round(65 + seed * 18) },
        ];

  const baseX = isDefender ? 34 : isAttacker ? 64 : 52;
  const baseY = player.foot === 'left' ? 24 : 66;

  const valueM = (player.current_market_value_eur ?? 25_000_000) / 1_000_000;
  const ovr = Math.min(91, Math.max(76, Math.round(77 + Math.min(12, valueM / 11) + seed * 3)));
  const positionCode = isKeeper ? 'GK' : isDefender ? 'CB' : isAttacker ? 'ST' : 'CM';
  const alternatePositions = isKeeper
    ? []
    : isDefender
      ? ['LB', 'CDM']
      : isAttacker
        ? ['LW', 'RW']
        : ['CAM', 'CDM'];

  const cardProfile: PlayerOfficialCardProfile = {
    overallRating: ovr,
    tier: ovr >= 88 ? 'gold' : ovr >= 83 ? 'emerald' : 'gold',
    positionCode,
    alternatePositions,
    preferredFootCode: player.foot === 'left' ? 'L' : 'R',
    skillMovesStars: isAttacker ? 4 : isKeeper ? 1 : 3,
    faceStats: isKeeper
      ? {
          pac: Math.round(78 + seed * 10),
          sho: Math.round(76 + seed * 10),
          pas: Math.round(79 + seed * 10),
          dri: Math.round(80 + seed * 10),
          def: Math.round(48 + seed * 10),
          phy: Math.round(80 + seed * 9),
        }
      : isDefender
        ? {
            pac: Math.round(74 + seed * 12),
            sho: Math.round(46 + seed * 14),
            pas: Math.round(72 + seed * 13),
            dri: Math.round(69 + seed * 13),
            def: Math.round(81 + seed * 10),
            phy: Math.round(80 + seed * 10),
          }
        : isAttacker
          ? {
              pac: Math.round(83 + seed * 11),
              sho: Math.round(80 + seed * 10),
              pas: Math.round(74 + seed * 11),
              dri: Math.round(82 + seed * 10),
              def: Math.round(38 + seed * 14),
              phy: Math.round(72 + seed * 12),
            }
          : {
              pac: Math.round(73 + seed * 12),
              sho: Math.round(72 + seed * 12),
              pas: Math.round(81 + seed * 10),
              dri: Math.round(80 + seed * 10),
              def: Math.round(73 + seed * 12),
              phy: Math.round(77 + seed * 11),
            },
    playStyles: isDefender
      ? [
          {
            name: 'Intercept+',
            nameFr: 'Interception+',
            tier: 'plus',
            category: 'defending',
            descriptionEn: 'Proactive lane-reading and clean first-touch recovery interceptions.',
            descriptionFr: 'Lecture anticipée des lignes de passe et interceptions propres.',
          },
          {
            name: 'Bruiser',
            nameFr: 'Impact Physique',
            tier: 'standard',
            category: 'physical',
            descriptionEn: 'Strong shoulder-to-shoulder duel win rate in wide and central channels.',
            descriptionFr: 'Supériorité dans les duels épaule contre épaule.',
          },
          {
            name: 'Long Ball Pass',
            nameFr: 'Longue Passe',
            tier: 'standard',
            category: 'passing',
            descriptionEn: 'Accurate diagonal switches breaking the first pressing wave.',
            descriptionFr: 'Renversements diagonaux précis par-dessus le premier rideau.',
          },
        ]
      : isAttacker
        ? [
            {
              name: 'Quick Step+',
              nameFr: 'Foulée Rapide+',
              tier: 'plus',
              category: 'physical',
              descriptionEn: 'Sharp acceleration bursts separating from defenders on the shoulder.',
              descriptionFr: 'Démarrage fulgurant pour prendre le dos du défenseur.',
            },
            {
              name: 'Finesse Shot',
              nameFr: 'Tir en Finesse',
              tier: 'standard',
              category: 'scoring',
              descriptionEn: 'Composed inside-foot placement from half-space cutbacks.',
              descriptionFr: 'Finition placée de l’intérieur du pied depuis le demi-espace.',
            },
            {
              name: 'Technical',
              nameFr: 'Technique',
              tier: 'standard',
              category: 'ballControl',
              descriptionEn: 'Tight ball manipulation when attacking 1v1 inside the box.',
              descriptionFr: 'Conduite courte maîtrisée dans les petits espaces de la surface.',
            },
          ]
        : [
            {
              name: 'Incisive Pass+',
              nameFr: 'Passe Incisive+',
              tier: 'plus',
              category: 'passing',
              descriptionEn: 'Line-breaking vertical passes into runners between the lines.',
              descriptionFr: 'Passes verticales cassant les lignes vers les appels entre les lignes.',
            },
            {
              name: 'Press Proven',
              nameFr: 'Anti-Pressing',
              tier: 'standard',
              category: 'ballControl',
              descriptionEn: 'Retains possession under high-PPDA midfield pressure.',
              descriptionFr: 'Conservation sous pressing intense au cœur du jeu.',
            },
            {
              name: 'Relentless',
              nameFr: 'Infatigable',
              tier: 'standard',
              category: 'physical',
              descriptionEn: 'Sustains two-way box-to-box coverage across 90 minutes.',
              descriptionFr: 'Volume de courses constant sur les deux phases de jeu.',
            },
          ],
  };

  return {
    playerId: player.player_id,
    mostPlayedFormation: formation,
    secondaryFormation: '4-3-3 Asymmetric',
    tacticalRole: role,
    secondaryPositions: [player.sub_position || player.position || 'Utility'],
    trainedAt: `${player.nationality || 'European'} National Youth Pathway`,
    preferredTerrain: 'Hybrid Reinforced Natural Grass (UEFA Cat. 4)',
    terrainBreakdown: [
      { surface: 'Hybrid Natural (Wet)', rating: Math.round(88 + seed * 10) },
      { surface: 'Hybrid GrassMaster', rating: Math.round(86 + seed * 11) },
      { surface: 'Heavy Winter Pitch', rating: Math.round(79 + seed * 12) },
      { surface: 'Compact Dry Turf', rating: Math.round(84 + seed * 10) },
    ],
    competitionLevel: `Tier 1 Top-5 League & Continental`,
    yearsExperience: yearsExp,
    seniorMatches: Math.round(yearsExp * 34 + seed * 22),
    careerMinutes: Math.round((yearsExp * 34 + seed * 22) * 76),
    bestSkill,
    secondarySkill: 'Off-Ball Spatial Spacing & Second-Phase Pressing',
    weakFootStars: player.foot === 'both' ? 5 : 4,
    topSprintKmh: Number((31.2 + seed * 4.2).toFixed(1)),
    distancePer90Km: Number((10.1 + seed * 2.1).toFixed(1)),
    cardProfile,
    positioningZones: [
      { zone: isDefender ? 'Deep Build-Up Left/Right' : 'Primary Half-Space', sharePct: 39, actionsPer90: 24.5 },
      { zone: 'Central Progression Channel', sharePct: 27, actionsPer90: 17.8 },
      { zone: isAttacker ? 'Penalty Area Reception' : 'Counter-Press Zone', sharePct: 19, actionsPer90: 11.4 },
      { zone: 'Wide Touchline Outlet', sharePct: 10, actionsPer90: 6.2 },
      { zone: 'Weak-Side Switch Target', sharePct: 5, actionsPer90: 3.1 },
    ],
    percentiles,
    granularMetrics: [
      { key: 'xg90', labelEn: 'Non-Pen xG / 90', labelFr: 'xG hors pén. / 90', value: (isAttacker ? 0.44 : 0.14 + seed * 0.14).toFixed(2), percentile: Math.round(74 + seed * 21) },
      { key: 'xa90', labelEn: 'Expected Assists / 90', labelFr: 'xA / 90', value: (0.16 + seed * 0.18).toFixed(2), percentile: Math.round(76 + seed * 19) },
      { key: 'progCarries', labelEn: 'Prog. Carries / 90', labelFr: 'Conduites prog. / 90', value: (3.2 + seed * 3.1).toFixed(1), percentile: Math.round(78 + seed * 18) },
      { key: 'progPass', labelEn: 'Prog. Passes / 90', labelFr: 'Passes prog. / 90', value: (4.8 + seed * 4.4).toFixed(1), percentile: Math.round(79 + seed * 17) },
      { key: 'sca90', labelEn: 'Shot-Creating Actions / 90', labelFr: 'Actions de tir / 90', value: (2.8 + seed * 2.6).toFixed(1), percentile: Math.round(73 + seed * 20) },
      { key: 'pressRec', labelEn: 'Ball Recoveries / 90', labelFr: 'Récupérations / 90', value: (4.4 + seed * 3.9).toFixed(1), percentile: Math.round(75 + seed * 19) },
      { key: 'topSpeed', labelEn: 'Peak Sprint Speed', labelFr: 'Vitesse de pointe', value: `${(31.2 + seed * 4.2).toFixed(1)} km/h`, percentile: Math.round(72 + seed * 24) },
      { key: 'dist90', labelEn: 'Distance Covered / 90', labelFr: 'Distance / 90', value: `${(10.1 + seed * 2.1).toFixed(1)} km`, percentile: Math.round(74 + seed * 20) },
      { key: 'pressRes', labelEn: 'Press Resistance Rate', labelFr: 'Résistance pressing', value: `${Math.round(80 + seed * 12)}%`, percentile: Math.round(80 + seed * 15) },
      { key: 'duelWin', labelEn: 'Duels Won %', labelFr: 'Duels gagnés %', value: `${Math.round(52 + seed * 14)}%`, percentile: Math.round(76 + seed * 18) },
      { key: 'aerialWin', labelEn: 'Aerial Duel Win %', labelFr: 'Duels aériens %', value: `${Math.round(49 + seed * 21)}%`, percentile: Math.round(68 + seed * 24) },
      { key: 'hiSprints', labelEn: 'High-Int. Sprints / 90', labelFr: 'Sprints haute int. / 90', value: `${Math.round(18 + seed * 12)}`, percentile: Math.round(75 + seed * 20) },
    ],
    situationalSplits: [
      { context: 'vs Top-6 Opponents', rating: (7.4 + seed * 0.9).toFixed(1), outputPer90: 'High Tactical Discipline', note: 'Maintains positioning integrity in high-tempo matches' },
      { context: 'Under High Press', rating: (7.3 + seed * 0.9).toFixed(1), outputPer90: `${Math.round(81 + seed * 11)}% retention`, note: 'Quick orientation scan before first touch' },
      { context: 'Recent 5-Match Split', rating: (7.6 + seed * 0.8).toFixed(1), outputPer90: '+14% vs season avg', note: 'Upward physical & progression trend' },
    ],
    recentForm: [
      { opponent: 'Matchday -1', rating: 7.9, distanceKm: 10.8, keyAction: 'Progressive carry + key chance' },
      { opponent: 'Matchday -2', rating: 7.5, distanceKm: 10.5, keyAction: '90% pass completion' },
      { opponent: 'Matchday -3', rating: 8.1, distanceKm: 11.1, keyAction: 'Goal contribution in final 3rd' },
      { opponent: 'Matchday -4', rating: 7.3, distanceKm: 10.4, keyAction: '7 ball recoveries' },
      { opponent: 'Matchday -5', rating: 7.8, distanceKm: 10.9, keyAction: '4 line-breaking passes' },
    ],
    replays: [
      createReplay(
        `${player.player_id}-latest-1`,
        'League Matchday -1',
        player.current_club?.club_name || 'Domestic League',
        '2025-02-22',
        "58'",
        'Progressive Sequence',
        '+0.28 xThreat',
        [
          { t: 0, x: baseX - 10, y: baseY, ballX: baseX - 14, ballY: 50, speedKmh: 14.5, zone: 'Build-Up Pocket', event: 'Checks into passing lane' },
          { t: 3.0, x: baseX + 4, y: baseY - 4, ballX: baseX + 5, ballY: baseY - 4, speedKmh: 26.2, zone: 'Half-Space Drive', event: 'Progressive carry through midfield' },
          { t: 6.0, x: Math.min(92, baseX + 22), y: Math.max(22, baseY - 12), ballX: Math.min(95, baseX + 26), ballY: 46, speedKmh: 31.4, zone: 'Final Third Entry', event: 'Penetrates box & creates high-xG chance' },
        ],
        [
          { x: baseX, y: baseY, r: 20, intensity: 0.78 },
          { x: Math.min(88, baseX + 18), y: Math.max(25, baseY - 10), r: 18, intensity: 0.85 },
        ],
      ),
      createReplay(
        `${player.player_id}-latest-2`,
        'UCL Knockout',
        'UEFA Champions League',
        '2025-02-15',
        "71'",
        'Pressing & Recovery',
        '+0.21 xGChain',
        [
          { t: 0, x: baseX + 12, y: 36, ballX: baseX + 18, ballY: 30, speedKmh: 18.8, zone: 'Counter-Press', event: 'Triggers high press angle' },
          { t: 3.0, x: baseX + 16, y: 32, ballX: baseX + 16, ballY: 32, speedKmh: 29.4, zone: 'Midfield Trap', event: 'Wins possession cleanly' },
          { t: 6.0, x: Math.min(88, baseX + 24), y: 42, ballX: Math.min(94, baseX + 30), ballY: 48, speedKmh: 25.0, zone: 'Zone 14', event: 'Releases vertical forward pass' },
        ],
        [
          { x: baseX + 14, y: 34, r: 22, intensity: 0.84 },
        ],
      ),
      createReplay(
        `${player.player_id}-latest-3`,
        'League Matchday -3',
        'Domestic League',
        '2025-02-09',
        "29'",
        'Spatial Rotation',
        '+0.34 xThreat',
        [
          { t: 0, x: baseX - 6, y: 74, ballX: baseX - 10, ballY: 54, speedKmh: 13.0, zone: 'Weak-Side Channel', event: 'Holds width outside fullback' },
          { t: 3.0, x: baseX + 10, y: 58, ballX: baseX + 11, ballY: 57, speedKmh: 28.9, zone: 'Inner Corridor', event: 'Diagonal inward run onto switch' },
          { t: 6.0, x: Math.min(90, baseX + 24), y: 49, ballX: 96, ballY: 50, speedKmh: 23.4, zone: 'Edge of Box', event: 'Direct shot / final-third delivery' },
        ],
        [
          { x: baseX + 8, y: 60, r: 20, intensity: 0.8 },
        ],
      ),
    ],
  };
}

export function buildPlayerScoutingProfile(player: SilverPlayer): PlayerScoutingProfile {
  const curated = CURATED_PROFILES[player.player_id];
  if (curated) {
    return { playerId: player.player_id, ...curated };
  }
  return buildGenericProfile(player);
}
