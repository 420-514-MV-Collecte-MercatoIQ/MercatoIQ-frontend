import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SilverPlayer } from '../../../shared/types/domain.types';
import { usePlayerImageQuery } from '../hooks/usePlayersQueries';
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
  rayColor: string;
  accentLine: string;
  inkPrimary: string;
  inkSecondary: string;
  pillFill: string;
  pillStroke: string;
}

const PALETTES: Record<PlayerScoutingProfile['cardProfile']['tier'], CardPalette> = {
  icon: {
    rimStops: ['#af8e4f', '#f7efd8', '#8f6f34', '#dfca9c'],
    faceStops: ['#fcfaf3', '#efe6d0', '#dfd0ae'],
    rayColor: '#c5ab73',
    accentLine: '#9d7e43',
    inkPrimary: '#261e12',
    inkSecondary: '#5c4b2e',
    pillFill: '#f9f4e8',
    pillStroke: '#9d7e43',
  },
  gold: {
    rimStops: ['#9c7222', '#fae8a8', '#875f16', '#e3be68'],
    faceStops: ['#fcf3d4', '#efd387', '#d8b055'],
    rayColor: '#b88b2e',
    accentLine: '#876019',
    inkPrimary: '#271b06',
    inkSecondary: '#594011',
    pillFill: '#fbf1cf',
    pillStroke: '#8f671c',
  },
  emerald: {
    rimStops: ['#5c7469', '#e5eeea', '#43584f', '#bfd0c8'],
    faceStops: ['#f6f9f7', '#e2ebe6', '#c9d8d0'],
    rayColor: '#8aa397',
    accentLine: '#526b60',
    inkPrimary: '#16241e',
    inkSecondary: '#3f564c',
    pillFill: '#f2f6f4',
    pillStroke: '#5b7569',
  },
};

const STAT_X = [47, 80, 113, 147, 180, 213] as const;

function extractCardDisplayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return fullName;
  return parts[parts.length - 1];
}

export function OfficialEaShieldCard({ player, profile }: OfficialEaShieldCardProps) {
  const { t } = useTranslation();
  const { cardProfile } = profile;
  const palette = PALETTES[cardProfile.tier];
  const uid = `ea-shield-${player.player_id}`;

  const { data: imageData } = usePlayerImageQuery(player.player_id, player.player_name);
  const portraitSrc = imageData?.image_url ?? imageData?.thumbnail_url ?? null;
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [crestFailed, setCrestFailed] = useState(false);

  useEffect(() => {
    setPortraitFailed(false);
  }, [portraitSrc]);

  useEffect(() => {
    setCrestFailed(false);
  }, [player.current_club?.club_id]);

  const displayName = extractCardDisplayName(player.player_name);
  const altPos = cardProfile.alternatePositions[0] ?? null;
  const clubId = player.current_club?.club_id ?? null;

  const stats = [
    { label: t('playerCard.stats.pac'), value: cardProfile.faceStats.pac },
    { label: t('playerCard.stats.sho'), value: cardProfile.faceStats.sho },
    { label: t('playerCard.stats.pas'), value: cardProfile.faceStats.pas },
    { label: t('playerCard.stats.dri'), value: cardProfile.faceStats.dri },
    { label: t('playerCard.stats.def'), value: cardProfile.faceStats.def },
    { label: t('playerCard.stats.phy'), value: cardProfile.faceStats.phy },
  ];

  return (
    <div className="relative w-[196px] sm:w-[208px] shrink-0 select-none drop-shadow-[0_14px_28px_rgba(15,23,42,0.18)]">
      <svg
        viewBox="0 0 260 368"
        className="w-full h-auto block"
        role="img"
        aria-label={`${player.player_name} ${cardProfile.overallRating} ${cardProfile.positionCode}`}
      >
        <defs>
          <linearGradient id={`${uid}-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.rimStops[0]} />
            <stop offset="32%" stopColor={palette.rimStops[1]} />
            <stop offset="68%" stopColor={palette.rimStops[2]} />
            <stop offset="100%" stopColor={palette.rimStops[3]} />
          </linearGradient>

          <linearGradient id={`${uid}-face`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={palette.faceStops[0]} />
            <stop offset="58%" stopColor={palette.faceStops[1]} />
            <stop offset="100%" stopColor={palette.faceStops[2]} />
          </linearGradient>

          <linearGradient id={`${uid}-lower-wash`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.faceStops[0]} stopOpacity="0" />
            <stop offset="22%" stopColor={palette.faceStops[0]} stopOpacity="0.92" />
            <stop offset="100%" stopColor={palette.faceStops[1]} stopOpacity="0.98" />
          </linearGradient>

          <radialGradient id={`${uid}-portrait-vignette`} cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="0.98" />
            <stop offset="84%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>

          <mask id={`${uid}-portrait-mask`}>
            <ellipse cx="144" cy="126" rx="62" ry="82" fill={`url(#${uid}-portrait-vignette)`} />
          </mask>

          <clipPath id={`${uid}-inner-clip`}>
            <path d={INNER_SHIELD_PATH} />
          </clipPath>
        </defs>

        {/* Metallic Outer Shield Bevel */}
        <path d={OUTER_SHIELD_PATH} fill={`url(#${uid}-rim)`} />
        <path
          d={OUTER_SHIELD_PATH}
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1"
        />

        {/* Clipped Inner Shield Surface */}
        <g clipPath={`url(#${uid}-inner-clip)`}>
          <rect x="0" y="0" width="260" height="368" fill={`url(#${uid}-face)`} />

          {/* Architectural Diagonal Facet Lines */}
          <g stroke={palette.rayColor} strokeOpacity="0.28" strokeWidth="1">
            <line x1="25" y1="190" x2="175" y2="20" />
            <line x1="55" y1="210" x2="215" y2="30" />
            <line x1="95" y1="215" x2="245" y2="50" />
            <polygon
              points="168,36 236,68 205,152"
              fill={palette.rayColor}
              fillOpacity="0.12"
              stroke={palette.rayColor}
              strokeOpacity="0.32"
            />
          </g>

          {/* Top-Center Heraldic Crest Mark */}
          <g transform="translate(130, 29)" fill={palette.accentLine}>
            <circle cx="-4.5" cy="-6.5" r="1" />
            <circle cx="0" cy="-7.8" r="1.2" />
            <circle cx="4.5" cy="-6.5" r="1" />
            <circle cx="0" cy="0" r="4.6" fill="none" stroke={palette.accentLine} strokeWidth="1" />
            <circle cx="0" cy="0" r="2" fillOpacity="0.55" />
          </g>

          {/* Player Portrait (Soft-Feathered Cutout Blending into Shield) */}
          <g mask={`url(#${uid}-portrait-mask)`}>
            {portraitSrc && !portraitFailed ? (
              <image
                href={portraitSrc}
                x="82"
                y="44"
                width="124"
                height="164"
                preserveAspectRatio="xMidYMin slice"
                onError={() => setPortraitFailed(true)}
              />
            ) : (
              <g transform="translate(144, 128)" fill={palette.accentLine} fillOpacity="0.18">
                <circle cx="0" cy="-32" r="24" />
                <path d="M -52 56 C -48 8, -26 -4, 0 -4 C 26 -4, 48 8, 52 56 Z" />
              </g>
            )}
          </g>

          {/* Lower Third Satin Wash */}
          <rect x="14" y="192" width="232" height="170" fill={`url(#${uid}-lower-wash)`} />
        </g>

        {/* Inner Metallic Hairline Contour */}
        <path
          d={INNER_SHIELD_PATH}
          fill="none"
          stroke={palette.accentLine}
          strokeOpacity="0.6"
          strokeWidth="1.15"
        />

        {/* Upper-Left OVR & Primary Position */}
        <g fill={palette.inkPrimary} textAnchor="middle">
          <text
            x="50"
            y="73"
            fontSize="38"
            fontWeight="800"
            letterSpacing="-1.2"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {cardProfile.overallRating}
          </text>
          <text x="50" y="92" fontSize="13.5" fontWeight="800" letterSpacing="1">
            {cardProfile.positionCode}
          </text>
          <line
            x1="36"
            y1="101"
            x2="64"
            y2="101"
            stroke={palette.accentLine}
            strokeOpacity="0.45"
            strokeWidth="1"
          />
        </g>

        {/* Left-Edge PlayStyle+ Hexagonal Badge */}
        <g transform="translate(18, 178)">
          <polygon
            points="0,-15 13,-7.5 13,7.5 0,15 -13,7.5 -13,-7.5"
            fill={palette.pillFill}
            stroke={palette.pillStroke}
            strokeWidth="1.4"
          />
          <polygon
            points="0,-11.5 10,-5.8 10,5.8 0,11.5 -10,5.8 -10,-5.8"
            fill="none"
            stroke={palette.accentLine}
            strokeOpacity="0.4"
            strokeWidth="0.8"
          />
          <path
            d="M -4.5 2.5 L -0.5 -3.5 L 1.5 0.5 L 5 -3"
            fill="none"
            stroke={palette.inkPrimary}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Right-Edge Alternate Position, Foot, and Skill/Weak-Foot Numeric Tags */}
        {altPos && (
          <g transform="translate(208, 60)">
            <rect
              x="0"
              y="0"
              width="30"
              height="16"
              rx="3"
              fill={palette.pillFill}
              stroke={palette.pillStroke}
              strokeWidth="1"
            />
            <text
              x="15"
              y="11.3"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="800"
              fill={palette.inkPrimary}
            >
              {altPos}
            </text>
          </g>
        )}

        <g transform="translate(212, 174)">
          <rect
            x="0"
            y="0"
            width="26"
            height="15"
            rx="3"
            fill={palette.pillFill}
            stroke={palette.pillStroke}
            strokeWidth="1"
          />
          <text
            x="13"
            y="10.8"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill={palette.inkPrimary}
          >
            {cardProfile.preferredFootCode}
          </text>
        </g>

        <g transform="translate(204, 193)">
          <rect
            x="0"
            y="0"
            width="34"
            height="15"
            rx="3"
            fill={palette.pillFill}
            stroke={palette.pillStroke}
            strokeWidth="1"
          />
          <text
            x="17"
            y="10.8"
            textAnchor="middle"
            fontSize="9"
            fontWeight="800"
            fill={palette.inkPrimary}
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {`${cardProfile.skillMovesStars} · ${profile.weakFootStars}`}
          </text>
        </g>

        {/* Nameplate & 6 Core Attributes */}
        <line
          x1="34"
          y1="216"
          x2="226"
          y2="216"
          stroke={palette.accentLine}
          strokeOpacity="0.45"
          strokeWidth="1"
        />

        <text
          x="130"
          y="239"
          textAnchor="middle"
          fontSize="20"
          fontWeight="800"
          letterSpacing="-0.3"
          fill={palette.inkPrimary}
        >
          {displayName}
        </text>

        <line
          x1="30"
          y1="249"
          x2="230"
          y2="249"
          stroke={palette.accentLine}
          strokeOpacity="0.38"
          strokeWidth="0.9"
        />

        {stats.map((stat, idx) => (
          <g key={stat.label} textAnchor="middle">
            <text
              x={STAT_X[idx]}
              y="266"
              fontSize="9.5"
              fontWeight="700"
              letterSpacing="0.5"
              fill={palette.inkSecondary}
            >
              {stat.label}
            </text>
            <text
              x={STAT_X[idx]}
              y="285"
              fontSize="16"
              fontWeight="800"
              fill={palette.inkPrimary}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {stat.value}
            </text>
          </g>
        ))}

        <line
          x1="88"
          y1="298"
          x2="172"
          y2="298"
          stroke={palette.accentLine}
          strokeOpacity="0.38"
          strokeWidth="0.9"
        />

        {/* Bottom Heraldic Bar: Nationality Flag + Club Crest */}
        <CountryFlagSvg nationality={player.nationality} x={105} y={310} width={20} height={13} />

        {clubId && !crestFailed ? (
          <image
            href={`https://tmssl.akamaized.net/images/wappen/head/${clubId}.png`}
            x="134"
            y="307"
            width="19"
            height="19"
            preserveAspectRatio="xMidYMid meet"
            onError={() => setCrestFailed(true)}
          />
        ) : (
          <g transform="translate(143.5, 316.5)">
            <circle
              r="7.5"
              fill={palette.pillFill}
              stroke={palette.accentLine}
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <circle r="3" fill={palette.accentLine} fillOpacity="0.45" />
          </g>
        )}
      </svg>
    </div>
  );
}
