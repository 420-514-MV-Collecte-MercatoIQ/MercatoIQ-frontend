import { useTranslation } from 'react-i18next';
import { Card } from '../../../shared/components/ui/Card';
import { ClubCrest } from '../../../shared/components/ui/ClubCrest';
import type { SilverPlayer } from '../../../shared/types/domain.types';
import {
  calculateAge,
   cn,
  formatCompactEur,
  formatDate,
  formatInteger,
} from '../../../shared/utils/formatters';
import type { PlayerScoutingProfile } from '../utils/playerScoutingProfile';
import { OfficialEaShieldCard } from './OfficialEaShieldCard';

interface PlayerOfficialCardProps {
  player: SilverPlayer;
  profile: PlayerScoutingProfile;
}

function PlayStyleHexMark({ isPlus }: { isPlus: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4 shrink-0 mt-0.5"
      aria-hidden="true"
    >
      <polygon
        points="10,1.5 17.5,5.8 17.5,14.2 10,18.5 2.5,14.2 2.5,5.8"
        fill={isPlus ? 'rgba(180, 142, 72, 0.16)' : 'transparent'}
        stroke={isPlus ? '#b48e48' : 'var(--border-strong)'}
        strokeWidth="1.3"
      />
      {isPlus && (
        <path
          d="M 10 6.5 L 10 13.5 M 6.5 10 L 13.5 10"
          stroke="#b48e48"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

interface OverviewMetricCellProps {
  label: string;
  primary: string;
  secondary?: string;
}

function OverviewMetricCell({ label, primary, secondary }: OverviewMetricCellProps) {
  return (
    <div className="min-w-0 space-y-0.5">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        {label}
      </div>
      <div className="text-sm font-bold text-[var(--text-primary)] truncate" title={primary}>
        {primary}
      </div>
      {secondary && (
        <div
          className="text-[11px] text-[var(--text-secondary)] truncate"
          title={secondary}
        >
          {secondary}
        </div>
      )}
    </div>
  );
}

export function PlayerOfficialCard({ player, profile }: PlayerOfficialCardProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const isFr = lang === 'fr';
  const { cardProfile } = profile;
  const age = calculateAge(player.date_of_birth);

  const ageAndHeight = [
    age !== null ? t('players.detail.years', { count: age }) : null,
    player.height_cm ? t('players.detail.heightUnit', { count: player.height_cm }) : null,
  ]
    .filter(Boolean)
    .join(' · ') || '—';

  const footLabel = player.foot
    ? player.foot.charAt(0).toUpperCase() + player.foot.slice(1)
    : cardProfile.preferredFootCode;

  return (
    <Card padding="md">
      <div className="flex flex-col lg:flex-row items-center lg:items-stretch gap-6">
        {/* Compact Official EA FC Shield Card */}
        <div className="flex flex-col items-center justify-center lg:pr-2">
          <OfficialEaShieldCard player={player} profile={profile} />
        </div>

        {/* Structured Institutional Bio, Scouting & PlayStyles Matrix */}
        <div className="flex-1 min-w-0 w-full flex flex-col justify-between divide-y divide-[var(--border-subtle)]">
          {/* Band 1: Valuation, Club, Physical Bio, Technical Split */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4">
            <OverviewMetricCell
              label={t('players.columns.currentValue')}
              primary={formatCompactEur(player.current_market_value_eur, lang)}
              secondary={`${t('players.columns.highestValue')}: ${formatCompactEur(player.highest_market_value_eur, lang)}`}
            />

            <div className="min-w-0 space-y-0.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('players.columns.club')}
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                {player.current_club?.club_id && (
                  <ClubCrest
                    clubId={player.current_club.club_id}
                    clubName={player.current_club.club_name}
                    size="sm"
                    className="h-4 w-4"
                  />
                )}
                <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {player.current_club?.club_name || '—'}
                </span>
              </div>
              {player.current_club?.contract_expiry && (
                <div className="text-[11px] text-[var(--text-secondary)] truncate">
                  {t('players.detail.contractUntil')}{' '}
                  {formatDate(player.current_club.contract_expiry, lang)}
                </div>
              )}
            </div>

            <OverviewMetricCell
              label={t('players.detail.age')}
              primary={ageAndHeight}
              secondary={player.date_of_birth ? formatDate(player.date_of_birth, lang) : undefined}
            />

            <OverviewMetricCell
              label={t('playerCard.technicalSplit')}
              primary={`${footLabel} · ${cardProfile.skillMovesStars}/5 · ${profile.weakFootStars}/5`}
              secondary={`${t('playerCard.skillMoves')} / ${t('playerCard.weakFoot')}`}
            />
          </div>

          {/* Band 2: Tactical System, Academy Origin, Terrain, Career Mileage */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4">
            <OverviewMetricCell
              label={t('playerDossier.mostPlayedFormation')}
              primary={profile.mostPlayedFormation}
              secondary={profile.tacticalRole}
            />

            <OverviewMetricCell
              label={t('playerDossier.trainedAt')}
              primary={profile.trainedAt}
              secondary={profile.competitionLevel}
            />

            <OverviewMetricCell
              label={t('playerDossier.preferredTerrain')}
              primary={profile.preferredTerrain}
              secondary={`${profile.topSprintKmh} km/h · ${profile.distancePer90Km} km/90`}
            />

            <OverviewMetricCell
              label={t('playerDossier.experience')}
              primary={t('playerDossier.experienceValue', {
                years: profile.yearsExperience,
                matches: formatInteger(profile.seniorMatches, lang),
              })}
              secondary={`${formatInteger(profile.careerMinutes, lang)} ${t('playerDossier.careerMinutes')}`}
            />
          </div>

          {/* Band 3: Official PlayStyles & Compact Attribute Strip */}
          <div className="pt-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('playerCard.playStylesPlus')}
              </span>
              <span className="text-[11px] font-mono-num font-semibold text-[var(--text-secondary)]">
                {cardProfile.overallRating} OVR · {cardProfile.positionCode}
                {cardProfile.alternatePositions.length > 0
                  ? ` (${cardProfile.alternatePositions.join(', ')})`
                  : ''}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
              {cardProfile.playStyles.map((ps) => {
                const isPlus = ps.tier === 'plus';
                return (
                  <div
                    key={ps.name}
                    className={cn(
                      'rounded-xl border px-3 py-2 flex items-start gap-2.5',
                      isPlus
                        ? 'border-[#b48e48]/45 bg-[var(--bg-surface-elevated)]/80'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45',
                    )}
                  >
                    <PlayStyleHexMark isPlus={isPlus} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                        {isFr ? ps.nameFr : ps.name}
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] leading-snug line-clamp-2 mt-0.5">
                        {isFr ? ps.descriptionFr : ps.descriptionEn}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
