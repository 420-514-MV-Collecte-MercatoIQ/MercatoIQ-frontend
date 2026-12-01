import { useTranslation } from 'react-i18next';
import { Award, Sparkles, Star, Zap } from 'lucide-react';
import { Badge } from '../../../shared/components/ui/Badge';
import { Card, CardHeader } from '../../../shared/components/ui/Card';
import { ClubCrest } from '../../../shared/components/ui/ClubCrest';
import type { SilverPlayer } from '../../../shared/types/domain.types';
import { cn } from '../../../shared/utils/formatters';
import type { PlayerScoutingProfile } from '../utils/playerScoutingProfile';
import { PlayerAvatar } from './PlayerAvatar';

interface PlayerOfficialCardProps {
  player: SilverPlayer;
  profile: PlayerScoutingProfile;
}

const COUNTRY_CODE_MAP: Record<string, string> = {
  France: 'FR',
  Portugal: 'PT',
  England: 'EN',
  Spain: 'ES',
  Brazil: 'BR',
  Germany: 'DE',
  Italy: 'IT',
  Argentina: 'AR',
  Netherlands: 'NL',
  Belgium: 'BE',
  Norway: 'NO',
};

const TIER_STYLES = {
  icon: {
    outer:
      'from-[#fdf6e3] via-[#ede0c4] to-[#c9a96e] border-[#d6b77b] text-[#271f12] shadow-[0_22px_50px_rgba(180,142,72,0.28)]',
    innerBorder: 'border-[#b9934c]/55',
    divider: 'bg-[#a98541]/45',
    badgeBg: 'bg-[#2a2113]/90 text-[#f8e7bf] border-[#c9a96e]/50',
    statMuted: 'text-[#6a5634]',
    labelKey: 'playerCard.tierIcon',
  },
  gold: {
    outer:
      'from-[#fef3c7] via-[#f4d47c] to-[#ca8a04] border-[#eab308] text-[#261b05] shadow-[0_22px_50px_rgba(202,138,4,0.26)]',
    innerBorder: 'border-[#a16207]/45',
    divider: 'bg-[#854d0e]/40',
    badgeBg: 'bg-[#291d05]/90 text-[#fde68a] border-[#eab308]/50',
    statMuted: 'text-[#66460b]',
    labelKey: 'playerCard.tierGold',
  },
  emerald: {
    outer:
      'from-[#ecfdf5] via-[#a7f3d0] to-[#10b981] border-[#10b981] text-[#052e22] shadow-[0_22px_50px_rgba(16,185,129,0.25)]',
    innerBorder: 'border-[#047857]/45',
    divider: 'bg-[#065f46]/35',
    badgeBg: 'bg-[#042f2e]/90 text-[#a7f3d0] border-[#34d399]/50',
    statMuted: 'text-[#065f46]',
    labelKey: 'playerCard.tierEmerald',
  },
} as const;

function renderStars(count: number) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${count} / 5`}>
      {Array.from({ length: 5 }).map((_, idx) => (
        <Star
          key={idx}
          className={cn(
            'h-3.5 w-3.5',
            idx < count
              ? 'fill-amber-400 text-amber-400'
              : 'text-[var(--text-muted)]/35',
          )}
        />
      ))}
    </span>
  );
}

export function PlayerOfficialCard({ player, profile }: PlayerOfficialCardProps) {
  const { t, i18n } = useTranslation();
  const isFr = i18n.language === 'fr';
  const { cardProfile } = profile;
  const tierTheme = TIER_STYLES[cardProfile.tier];

  const shortName = player.player_name.split(' ').slice(-1)[0];
  const natCode =
    (player.nationality && COUNTRY_CODE_MAP[player.nationality]) ||
    (player.nationality ? player.nationality.slice(0, 2).toUpperCase() : 'EU');

  const faceStatEntries: Array<{
    key: keyof typeof cardProfile.faceStats;
    label: string;
    value: number;
  }> = [
    { key: 'pac', label: t('playerCard.stats.pac'), value: cardProfile.faceStats.pac },
    { key: 'sho', label: t('playerCard.stats.sho'), value: cardProfile.faceStats.sho },
    { key: 'pas', label: t('playerCard.stats.pas'), value: cardProfile.faceStats.pas },
    { key: 'dri', label: t('playerCard.stats.dri'), value: cardProfile.faceStats.dri },
    { key: 'def', label: t('playerCard.stats.def'), value: cardProfile.faceStats.def },
    { key: 'phy', label: t('playerCard.stats.phy'), value: cardProfile.faceStats.phy },
  ];

  const primaryPlayStyle = cardProfile.playStyles.find((ps) => ps.tier === 'plus') ?? cardProfile.playStyles[0];

  return (
    <Card className="space-y-6">
      <CardHeader
        kicker={t('playerCard.kicker')}
        title={t('playerCard.title')}
        subtitle={t('playerCard.subtitle')}
        action={
          <Badge tone="primary" className="font-mono-num">
            {cardProfile.overallRating} OVR · {cardProfile.positionCode}
          </Badge>
        }
      />

      <div className="grid lg:grid-cols-12 gap-6 items-center">
        {/* Official Metallic Shield Player Card */}
        <div className="lg:col-span-5 flex justify-center">
          <div
            className={cn(
              'relative w-full max-w-[295px] rounded-t-[34px] rounded-b-[44px] border-2 bg-gradient-to-br p-4 select-none overflow-hidden',
              tierTheme.outer,
            )}
          >
            {/* Subtle diagonal metallic foil sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 h-56 w-56 rotate-12 bg-white/25 blur-2xl rounded-full"
            />
            <div
              className={cn(
                'relative rounded-t-[24px] rounded-b-[34px] border px-4 pt-3 pb-4 space-y-3',
                tierTheme.innerBorder,
              )}
            >
              {/* Top Tier Pill */}
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase',
                    tierTheme.badgeBg,
                  )}
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  {t(tierTheme.labelKey)}
                </span>
                <span className="text-[10px] font-bold tracking-wider uppercase opacity-80">
                  {cardProfile.preferredFootCode} · {cardProfile.skillMovesStars}★/{profile.weakFootStars}★
                </span>
              </div>

              {/* Main Card Body: OVR/Crests Left + Portrait Center + Alt Positions Right */}
              <div className="relative grid grid-cols-12 items-center gap-1 pt-1">
                {/* Left Column: OVR, Pos, Nationality, Club */}
                <div className="col-span-3 flex flex-col items-center text-center space-y-1.5 z-10">
                  <div className="leading-none">
                    <div className="text-[36px] font-black tracking-tight font-mono-num">
                      {cardProfile.overallRating}
                    </div>
                    <div className="text-xs font-extrabold tracking-widest uppercase">
                      {cardProfile.positionCode}
                    </div>
                  </div>
                  <div className={cn('h-px w-7', tierTheme.divider)} />
                  <span
                    className="inline-flex items-center justify-center rounded px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider bg-white/55 border border-black/10"
                    title={player.nationality || 'Europe'}
                  >
                    {natCode}
                  </span>
                  {player.current_club?.club_id && (
                    <ClubCrest
                      clubId={player.current_club.club_id}
                      clubName={player.current_club.club_name}
                      size="sm"
                    />
                  )}
                </div>

                {/* Center: High-res Player Portrait */}
                <div className="col-span-7 flex flex-col items-center justify-end pt-1">
                  <div className="relative">
                    <PlayerAvatar
                      playerId={player.player_id}
                      playerName={player.player_name}
                      size="lg"
                      className="h-28 w-28 ring-2 ring-white/60 shadow-lg"
                    />
                    {primaryPlayStyle && (
                      <div
                        title={isFr ? primaryPlayStyle.nameFr : primaryPlayStyle.name}
                        className={cn(
                          'absolute -left-3 bottom-1 h-7 w-7 rotate-45 rounded-[6px] border flex items-center justify-center shadow-md',
                          tierTheme.badgeBg,
                        )}
                      >
                        <Zap className="h-3.5 w-3.5 -rotate-45" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Alternate Positions */}
                <div className="col-span-2 flex flex-col items-center gap-1.5 z-10">
                  {cardProfile.alternatePositions.slice(0, 2).map((alt) => (
                    <span
                      key={alt}
                      className="rounded-md bg-white/60 border border-black/15 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide"
                    >
                      {alt}
                    </span>
                  ))}
                </div>
              </div>

              {/* Player Name Plate */}
              <div className="text-center pt-1">
                <div className="text-lg font-black tracking-tight uppercase truncate">
                  {shortName}
                </div>
                <div className={cn('h-px w-full mt-1.5', tierTheme.divider)} />
              </div>

              {/* 6-Attribute Face Stats Grid */}
              <div className="grid grid-cols-6 gap-1 text-center pt-0.5">
                {faceStatEntries.map((stat) => (
                  <div key={stat.key} className="space-y-0.5">
                    <div className={cn('text-[9px] font-bold tracking-wider', tierTheme.statMuted)}>
                      {stat.label}
                    </div>
                    <div className="text-sm font-black font-mono-num leading-none">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: PlayStyles+, Skill Stars & Attribute Bars */}
        <div className="lg:col-span-7 space-y-5">
          {/* Skill Moves, Weak Foot, Preferred Foot */}
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/65 p-3.5 space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('playerCard.skillMoves')}
              </div>
              <div className="flex items-center justify-between gap-2">
                {renderStars(cardProfile.skillMovesStars)}
                <span className="text-xs font-bold font-mono-num text-[var(--text-primary)]">
                  {cardProfile.skillMovesStars}★
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/65 p-3.5 space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('playerCard.weakFoot')}
              </div>
              <div className="flex items-center justify-between gap-2">
                {renderStars(profile.weakFootStars)}
                <span className="text-xs font-bold font-mono-num text-[var(--text-primary)]">
                  {profile.weakFootStars}★
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/65 p-3.5 space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('playerCard.preferredFoot')}
              </div>
              <div className="text-sm font-bold text-[var(--text-primary)] capitalize">
                {player.foot || cardProfile.preferredFootCode}
              </div>
            </div>
          </div>

          {/* PlayStyles+ & Traits */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <Award className="h-3.5 w-3.5 text-amber-500" />
              <span>{t('playerCard.playStylesPlus')}</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {cardProfile.playStyles.map((ps) => {
                const isPlus = ps.tier === 'plus';
                return (
                  <div
                    key={ps.name}
                    className={cn(
                      'rounded-2xl border p-3 flex items-start gap-3 transition-colors',
                      isPlus
                        ? 'border-amber-500/40 bg-amber-500/10'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60',
                    )}
                  >
                    <div
                      className={cn(
                        'mt-1 h-6 w-6 shrink-0 rotate-45 rounded-[5px] border flex items-center justify-center',
                        isPlus
                          ? 'bg-amber-400/20 border-amber-400 text-amber-500'
                          : 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--accent-primary)]',
                      )}
                    >
                      <Zap className="h-3 w-3 -rotate-45" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {isFr ? ps.nameFr : ps.name}
                        </span>
                        {isPlus && (
                          <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-600 dark:text-amber-300">
                            PLAYSTYLE+
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
                        {isFr ? ps.descriptionFr : ps.descriptionEn}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6 Core Attribute Bars */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {t('playerCard.faceRatingsTitle')}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {faceStatEntries.map((stat) => (
                <div key={stat.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">{stat.label}</span>
                    <span className="font-bold font-mono-num text-[var(--text-primary)]">
                      {stat.value}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        stat.value >= 88
                          ? 'bg-emerald-500'
                          : stat.value >= 75
                            ? 'bg-sky-500'
                            : 'bg-amber-500',
                      )}
                      style={{ width: `${stat.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
