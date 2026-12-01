import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SilverPlayer } from '../../../shared/types/domain.types';
import { usePlayerCutoutQuery, usePlayerImageQuery } from '../hooks/usePlayersQueries';
import type { PlayerScoutingProfile } from '../utils/playerScoutingProfile';
import { CountryFlagSvg } from './CountryFlagSvg';

interface OfficialEaShieldCardProps {
  player: SilverPlayer;
  profile: PlayerScoutingProfile;
}

const OUTER_SHIELD_PATH =
  'M 130 5 C 110 21, 74 24, 38 19 L 15 33 L 15 74 L 9 84 L 9 278 C 9 321, 67 350, 130 364 C 193 350, 251 321, 251 278 L 251 84 L 245 74 L 245 33 L 222 19 C 186 24, 150 21, 130 5 Z';

const INNER_SHIELD_PATH =
  'M 130 13 C 111 27, 76 30, 42 26 L 22 38 L 22 76 L 17 85 L 17 276 C 17 314, 71 342, 130 356 C 189 342, 243 314, 243 276 L 243 85 L 238 76 L 238 38 L 218 26 C 184 30, 149 27, 130 13 Z';

interface CardPalette {
  rimStops: [string, string, string, string];
  faceStops: [string, string, string];
  lowerStops: [string, string, string];
  haloColor: string;
  rayColor: string;
  accentLine: string;
  inkPrimary: string;
  inkSecondary: string;
  pillFill: string;
}

const PALETTES: Record<PlayerScoutingProfile['cardProfile']['tier'], CardPalette> = {
  icon: {
    // Royal TOTY Sapphire & Brushed Champagne Gold
    rimStops: ['#b8892d', '#faebb2', '#825b12', '#e7c36a'],
    faceStops: ['#1639b5', '#0b2075', '#051042'],
    lowerStops: ['#091a63', '#061248', '#040b30'],
    haloColor: '#3b82f6',
    rayColor: '#e9cb7c',
    accentLine: '#d8b45c',
    inkPrimary: '#f7e4a6',
    inkSecondary: '#d4b86a',
    pillFill: '#0c227a',
  },
  gold: {
    // Classic FUT Satin Sunburst Gold
    rimStops: ['#a47820', '#fcedb4', '#865e12', '#e6c167'],
    faceStops: ['#fbf0c7', '#efd282', '#d7af52'],
    lowerStops: ['#f6e4a6', '#e8c66f', '#d3a94b'],
    haloColor: '#ffffff',
    rayColor: '#c39432',
    accentLine: '#8a6218',
    inkPrimary: '#2a1d06',
    inkSecondary: '#594011',
    pillFill: '#fbf1cf',
  },
  emerald: {
    // FUT Champagne Gold-Platinum
    rimStops: ['#9c8248', '#fbf3d8', '#796131', '#e3cfa0'],
    faceStops: ['#fcf8ea', '#eee1b8', '#d9c58f'],
    lowerStops: ['#f7efcf', '#e8d8a7', '#d2bc81'],
    haloColor: '#ffffff',
    rayColor: '#b39a5d',
    accentLine: '#7d6636',
    inkPrimary: '#261e0d',
    inkSecondary: '#554525',
    pillFill: '#faf5e4',
  },
};

function extractCardDisplayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return fullName.toUpperCase();
  return parts[parts.length - 1].toUpperCase();
}

export function OfficialEaShieldCard({ player, profile }: OfficialEaShieldCardProps) {
  const { t } = useTranslation();
  const { cardProfile } = profile;
  const palette = PALETTES[cardProfile.tier];
  const uid = `ea-shield-${player.player_id}`;

  const cutoutQuery = usePlayerCutoutQuery(player.player_id, player.player_name);
  const [cutoutFailed, setCutoutFailed] = useState(false);

  const cutoutSrc = !cutoutFailed ? (cutoutQuery.data ?? null) : null;
  const shouldLoadFallback = cutoutQuery.isFetched && !cutoutSrc;

  const fallbackQuery = usePlayerImageQuery(
    shouldLoadFallback ? player.player_id : 0,
    player.player_name,
  );
  const fallbackSrc =
    fallbackQuery.data?.image_url ?? fallbackQuery.data?.thumbnail_url ?? null;

  const [fallbackFailed, setFallbackFailed] = useState(false);
  const [crestFailed, setCrestFailed] = useState(false);

  useEffect(() => {
    setCutoutFailed(false);
  }, [cutoutQuery.data]);

  useEffect(() => {
    setFallbackFailed(false);
  }, [fallbackSrc]);

  useEffect(() => {
    setCrestFailed(false);
  }, [player.current_club?.club_id]);

  const displayName = extractCardDisplayName(player.player_name);
  const clubId = player.current_club?.club_id ?? null;

  const leftStats = [
    { label: t('playerCard.stats.pac'), value: cardProfile.faceStats.pac },
    { label: t('playerCard.stats.sho'), value: cardProfile.faceStats.sho },
    { label: t('playerCard.stats.pas'), value: cardProfile.faceStats.pas },
  ];

  const rightStats = [
    { label: t('playerCard.stats.dri'), value: cardProfile.faceStats.dri },
    { label: t('playerCard.stats.def'), value: cardProfile.faceStats.def },
    { label: t('playerCard.stats.phy'), value: cardProfile.faceStats.phy },
  ];

  const hasTransparentCutout = Boolean(cutoutSrc);
  const hasFallbackPhoto = !hasTransparentCutout && Boolean(fallbackSrc) && !fallbackFailed;

  return (
    <div className="relative w-[198px] sm:w-[212px] shrink-0 select-none drop-shadow-[0_16px_30px_rgba(15,23,42,0.22)]">
      <svg
        viewBox="0 0 260 368"
        className="w-full h-auto block"
        role="img"
        aria-label={`${player.player_name} ${cardProfile.overallRating} ${cardProfile.positionCode}`}
      >
        <defs>
          <linearGradient id={`${uid}-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.rimStops[0]} />
            <stop offset="30%" stopColor={palette.rimStops[1]} />
            <stop offset="68%" stopColor={palette.rimStops[2]} />
            <stop offset="100%" stopColor={palette.rimStops[3]} />
          </linearGradient>

          <linearGradient id={`${uid}-face`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={palette.faceStops[0]} />
            <stop offset="55%" stopColor={palette.faceStops[1]} />
            <stop offset="100%" stopColor={palette.faceStops[2]} />
          </linearGradient>

          <radialGradient id={`${uid}-halo`} cx="62%" cy="32%" r="48%">
            <stop offset="0%" stopColor={palette.haloColor} stopOpacity="0.42" />
            <stop offset="55%" stopColor={palette.haloColor} stopOpacity="0.14" />
            <stop offset="100%" stopColor={palette.haloColor} stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`${uid}-lower-wash`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.lowerStops[0]} stopOpacity="0" />
            <stop offset="16%" stopColor={palette.lowerStops[0]} stopOpacity="0.94" />
            <stop offset="45%" stopColor={palette.lowerStops[1]} stopOpacity="0.99" />
            <stop offset="100%" stopColor={palette.lowerStops[2]} stopOpacity="1" />
          </linearGradient>

          {/* Seamless Chest-Only Dissolve for Transparent PNG Cutouts */}
          <linearGradient id={`${uid}-cutout-chest-fade`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="82%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="95%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <mask id={`${uid}-cutout-mask`}>
            <rect x="0" y="24" width="260" height="186" fill={`url(#${uid}-cutout-chest-fade)`} />
          </mask>

          {/* Soft 4-Side Vignette Only for Non-Cutout Fallback JPEGs */}
          <radialGradient id={`${uid}-fallback-vignette`} cx="50%" cy="44%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="78%" stopColor="#ffffff" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>

          <mask id={`${uid}-fallback-mask`}>
            <rect x="0" y="0" width="260" height="368" fill="#000000" />
            <ellipse cx="162" cy="116" rx="54" ry="70" fill={`url(#${uid}-fallback-vignette)`} />
          </mask>

          <filter id={`${uid}-cutout-shadow`} x="-15%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="-2" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.28" />
          </filter>

          <clipPath id={`${uid}-inner-clip`}>
            <path d={INNER_SHIELD_PATH} />
          </clipPath>
        </defs>

        {/* Metallic Outer Shield Bevel */}
        <path d={OUTER_SHIELD_PATH} fill={`url(#${uid}-rim)`} />
        <path
          d={OUTER_SHIELD_PATH}
          fill="none"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="1"
        />

        {/* Clipped Inner Shield Surface */}
        <g clipPath={`url(#${uid}-inner-clip)`}>
          <rect x="0" y="0" width="260" height="368" fill={`url(#${uid}-face)`} />
          <rect x="0" y="0" width="260" height="240" fill={`url(#${uid}-halo)`} />

          {/* Smooth FUT Sunburst Ribbons & Compass Arc Behind Portrait */}
          <g fill={palette.rayColor} fillOpacity="0.13">
            <polygon points="82,208 188,18 222,24 114,208" />
            <polygon points="118,208 242,46 252,78 150,208" />
            <polygon points="52,208 134,16 156,18 76,208" />
          </g>
          <circle
            cx="160"
            cy="122"
            r="64"
            fill="none"
            stroke={palette.rayColor}
            strokeOpacity="0.24"
            strokeWidth="1"
          />
          <circle
            cx="160"
            cy="122"
            r="48"
            fill="none"
            stroke={palette.rayColor}
            strokeOpacity="0.16"
            strokeWidth="0.8"
          />

          {/* Top-Center Heraldic Crest Mark */}
          <g transform="translate(130, 28)" fill={palette.accentLine}>
            <circle cx="-4.5" cy="-6.5" r="1" />
            <circle cx="0" cy="-7.8" r="1.2" />
            <circle cx="4.5" cy="-6.5" r="1" />
            <circle cx="0" cy="0" r="4.6" fill="none" stroke={palette.accentLine} strokeWidth="1" />
            <circle cx="0" cy="0" r="2" fillOpacity="0.65" />
          </g>

          {/* Integrated Player Cutout (Zero Background, Smooth Chest Melt) */}
          {hasTransparentCutout && cutoutSrc ? (
            <g mask={`url(#${uid}-cutout-mask)`} filter={`url(#${uid}-cutout-shadow)`}>
              <image
                href={cutoutSrc}
                x="78"
                y="34"
                width="172"
                height="176"
                preserveAspectRatio="xMidYMax meet"
                onError={() => setCutoutFailed(true)}
              />
            </g>
          ) : hasFallbackPhoto && fallbackSrc ? (
            <g mask={`url(#${uid}-fallback-mask)`}>
              <image
                href={fallbackSrc}
                x="94"
                y="42"
                width="136"
                height="162"
                preserveAspectRatio="xMidYMin slice"
                onError={() => setFallbackFailed(true)}
              />
            </g>
          ) : (
            <g transform="translate(162, 128)" fill={palette.rayColor} fillOpacity="0.22">
              <circle cx="0" cy="-30" r="23" />
              <path d="M -50 56 C -46 8, -24 -4, 0 -4 C 24 -4, 46 8, 50 56 Z" />
            </g>
          )}

          {/* Smooth Lower Satin Chamber Dissolve */}
          <rect x="14" y="182" width="232" height="182" fill={`url(#${uid}-lower-wash)`} />
        </g>

        {/* Inner Metallic Hairline Contour */}
        <path
          d={INNER_SHIELD_PATH}
          fill="none"
          stroke={palette.accentLine}
          strokeOpacity="0.68"
          strokeWidth="1.2"
        />

        {/* Left-Side Vertical Stack: OVR, Position, Flag, Club Crest */}
        <g fill={palette.inkPrimary} textAnchor="middle">
          <text
            x="55"
            y="73"
            fontSize="38"
            fontWeight="800"
            letterSpacing="-1.2"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {cardProfile.overallRating}
          </text>
          <text x="55" y="93" fontSize="14" fontWeight="800" letterSpacing="0.8">
            {cardProfile.positionCode}
          </text>
        </g>

        <line
          x1="39"
          y1="102"
          x2="71"
          y2="102"
          stroke={palette.accentLine}
          strokeOpacity="0.5"
          strokeWidth="1"
        />

        <CountryFlagSvg nationality={player.nationality} x={42} y={111} width={26} height={17} />

        <line
          x1="39"
          y1="137"
          x2="71"
          y2="137"
          stroke={palette.accentLine}
          strokeOpacity="0.5"
          strokeWidth="1"
        />

        {clubId && !crestFailed ? (
          <image
            href={`https://tmssl.akamaized.net/images/wappen/head/${clubId}.png`}
            x="40"
            y="146"
            width="30"
            height="30"
            preserveAspectRatio="xMidYMid meet"
            onError={() => setCrestFailed(true)}
          />
        ) : (
          <g transform="translate(55, 161)">
            <circle
              r="11"
              fill={palette.pillFill}
              stroke={palette.accentLine}
              strokeOpacity="0.6"
              strokeWidth="1"
            />
            <circle r="4" fill={palette.accentLine} fillOpacity="0.45" />
          </g>
        )}

        {/* Center Nameplate */}
        <line
          x1="34"
          y1="206"
          x2="226"
          y2="206"
          stroke={palette.accentLine}
          strokeOpacity="0.48"
          strokeWidth="0.95"
        />

        <text
          x="130"
          y="229"
          textAnchor="middle"
          fontSize="19.5"
          fontWeight="800"
          letterSpacing="0.6"
          fill={palette.inkPrimary}
        >
          {displayName}
        </text>

        <line
          x1="34"
          y1="239"
          x2="226"
          y2="239"
          stroke={palette.accentLine}
          strokeOpacity="0.42"
          strokeWidth="0.9"
        />

        {/* Classic 2-Column x 3-Row Stats Block Under Nameplate */}
        <line
          x1="130"
          y1="251"
          x2="130"
          y2="313"
          stroke={palette.accentLine}
          strokeOpacity="0.42"
          strokeWidth="0.95"
        />

        {leftStats.map((stat, idx) => {
          const yPos = 266 + idx * 22;
          return (
            <g key={stat.label}>
              <text
                x="70"
                y={yPos}
                textAnchor="end"
                fontSize="16"
                fontWeight="800"
                fill={palette.inkPrimary}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {stat.value}
              </text>
              <text
                x="77"
                y={yPos}
                textAnchor="start"
                fontSize="13.5"
                fontWeight="700"
                letterSpacing="0.4"
                fill={palette.inkSecondary}
              >
                {stat.label}
              </text>
            </g>
          );
        })}

        {rightStats.map((stat, idx) => {
          const yPos = 266 + idx * 22;
          return (
            <g key={stat.label}>
              <text
                x="170"
                y={yPos}
                textAnchor="end"
                fontSize="16"
                fontWeight="800"
                fill={palette.inkPrimary}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {stat.value}
              </text>
              <text
                x="177"
                y={yPos}
                textAnchor="start"
                fontSize="13.5"
                fontWeight="700"
                letterSpacing="0.4"
                fill={palette.inkSecondary}
              >
                {stat.label}
              </text>
            </g>
          );
        })}

        {/* Bottom Footer Mark */}
        <line
          x1="112"
          y1="325"
          x2="148"
          y2="325"
          stroke={palette.accentLine}
          strokeOpacity="0.45"
          strokeWidth="0.95"
        />
        <text
          x="130"
          y="341"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          letterSpacing="1.6"
          fill={palette.inkSecondary}
        >
          MQ
        </text>
      </svg>
    </div>
  );
}
