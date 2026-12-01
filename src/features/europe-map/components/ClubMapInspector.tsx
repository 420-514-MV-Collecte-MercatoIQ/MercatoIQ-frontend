import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  Compass,
  Landmark,
  Layers,
  MapPin,
  MessageSquareText,
  Shield,
  Users,
} from 'lucide-react';
import { getClubRoi } from '../../analytics/api/analyticsApi';
import { getPlayers } from '../../players/api/playersApi';
import { PlayerAvatar } from '../../players/components/PlayerAvatar';
import { useScoutingCopilotOptional } from '../../copilot/context/ScoutingCopilotContext';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { ClubCrest } from '../../../shared/components/ui/ClubCrest';
import { useDemoMode } from '../../../shared/context/DemoModeContext';
import { getCompetitionLabel } from '../../../shared/types/constants';
import {
  formatCompactEur,
  formatInteger,
  formatPer90,
  formatRoiPercent,
} from '../../../shared/utils/formatters';
import type { EuropeanClubGeoProfile } from '../data/europeanClubsGeo';

interface ClubMapInspectorProps {
  club: EuropeanClubGeoProfile;
}

export function ClubMapInspector({ club }: ClubMapInspectorProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { isDemoMode } = useDemoMode();
  const copilot = useScoutingCopilotOptional();

  const roiQuery = useQuery({
    queryKey: ['europe-map', 'roi', isDemoMode, club.club_id],
    queryFn: () => getClubRoi({ club_id: club.club_id, page: 1, limit: 5 }),
  });

  const playersQuery = useQuery({
    queryKey: ['europe-map', 'players', isDemoMode, club.club_id],
    queryFn: () => getPlayers({ club_id: club.club_id, page: 1, limit: 6 }),
  });

  const latestRoi = roiQuery.data?.data?.[0] ?? null;
  const squadPlayers = playersQuery.data?.data ?? [];

  return (
    <Card className="space-y-5 animate-fade-slide-up">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3.5 min-w-0">
          <ClubCrest clubId={club.club_id} clubName={club.name} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge tone="primary" className="font-mono-num">
                {getCompetitionLabel(club.competition_id)}
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                <MapPin className="h-3 w-3" />
                {club.city}, {t(`countries.${club.country}`, { defaultValue: club.country })}
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] truncate mt-1">
              {club.name}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {club.stadium} · {formatInteger(club.capacity, lang)} · Est. {club.founded}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <MiniStat
          label={t('clubRoi.columns.roi')}
          value={latestRoi ? formatRoiPercent(latestRoi.roi, lang) : '—'}
          accent
        />
        <MiniStat
          label={t('clubRoi.columns.valueGain')}
          value={latestRoi ? formatCompactEur(latestRoi.total_value_gain_eur, lang) : '—'}
        />
        <MiniStat
          label={t('clubRoi.columns.feesPaid')}
          value={latestRoi ? formatCompactEur(latestRoi.total_fees_paid_eur, lang) : '—'}
        />
        <MiniStat
          label={t('clubRoi.columns.gaPerMillion')}
          value={latestRoi ? formatPer90(latestRoi.ga_per_m_eur, lang) : '—'}
        />
      </div>

      <div className="space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {t('europeMap.tacticalIdentity')}
        </div>
        <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
          <DetailRow
            icon={<Layers className="h-3.5 w-3.5" />}
            label={t('europeMap.formation')}
            value={`${club.primaryFormation} / ${club.secondaryFormation}`}
          />
          <DetailRow
            icon={<Compass className="h-3.5 w-3.5" />}
            label={t('europeMap.pressing')}
            value={`${club.pressingStyle} (PPDA ${club.ppda})`}
          />
          <DetailRow
            icon={<Landmark className="h-3.5 w-3.5" />}
            label={t('europeMap.pitchSurface')}
            value={club.pitchSurface}
          />
          <DetailRow
            icon={<Shield className="h-3.5 w-3.5" />}
            label={t('europeMap.academyIndex')}
            value={`${club.academyOutputIndex}/100 · ${t('europeMap.avgAge')} ${club.avgSquadAge}`}
          />
        </div>
        <div className="rounded-2xl bg-[var(--bg-surface-elevated)]/65 px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">
            {t('europeMap.recruitmentDna')}:{' '}
          </span>
          {club.recruitmentProfile} · {t('europeMap.possession')} {club.possessionPct}%
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <Users className="h-3.5 w-3.5" />
            {t('europeMap.trackedSquad')}
          </span>
          <Link
            to="/players"
            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-0.5"
          >
            {t('dashboard.exploreAll')}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {squadPlayers.length > 0 ? (
          <div className="space-y-2">
            {squadPlayers.map((p) => (
              <Link
                key={p.player_id}
                to={`/players/${p.player_id}`}
                className="flex items-center justify-between gap-3 rounded-2xl px-3 py-2 bg-[var(--bg-surface-elevated)]/55 hover:bg-[var(--bg-surface-elevated)] transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PlayerAvatar playerId={p.player_id} playerName={p.player_name} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {p.player_name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {p.sub_position || p.position} · {p.nationality}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-mono-num font-bold text-[var(--text-primary)] shrink-0">
                  {formatCompactEur(p.current_market_value_eur, lang)}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)] py-2">
            {t('europeMap.noRosterInSample')}
          </p>
        )}
      </div>

      <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
        {copilot && (
          <Button
            variant="primary"
            size="sm"
            leftIcon={<MessageSquareText className="h-3.5 w-3.5" />}
            onClick={() =>
              copilot.openCopilot({
                type: 'club',
                id: club.club_id,
                name: club.name,
                initialPrompt: t('copilot.clubQuickPrompt', { club: club.name }),
              })
            }
          >
            {t('europeMap.askCopilotClub')}
          </Button>
        )}
        <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
          {club.lat.toFixed(2)}°N, {club.lng.toFixed(2)}°E
        </span>
      </div>
    </Card>
  );
}

function MiniStat({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl bg-[var(--bg-surface-elevated)]/60 px-3 py-2.5">
      <div className="text-[10px] font-medium text-[var(--text-muted)] truncate">{label}</div>
      <div
        className={`text-sm sm:text-base font-bold font-mono-num mt-0.5 ${
          accent ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-[var(--bg-surface-elevated)]/50 px-3 py-2.5 space-y-1">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        {icon}
        <span>{label}</span>
      </div>
      <div className="text-xs font-semibold text-[var(--text-primary)] leading-snug">{value}</div>
    </div>
  );
}
