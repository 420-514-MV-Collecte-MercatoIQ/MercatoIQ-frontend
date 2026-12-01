import { useTranslation } from 'react-i18next';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Badge } from '../../../shared/components/ui/Badge';
import { Card, CardHeader } from '../../../shared/components/ui/Card';
import type { SilverPlayer } from '../../../shared/types/domain.types';
import type { PlayerScoutingProfile } from '../utils/playerScoutingProfile';

interface PlayerTacticalDossierProps {
  player: SilverPlayer;
  profile: PlayerScoutingProfile;
}

export function PlayerTacticalDossier({ player, profile }: PlayerTacticalDossierProps) {
  const { t, i18n } = useTranslation();
  const isFr = i18n.language === 'fr';

  return (
    <div className="space-y-5">
      {/* Percentile Radar + Spatial Corridor & Situational Splits */}
      <div className="grid xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-5 flex flex-col justify-between space-y-4">
          <CardHeader
            kicker={t('playerDossier.radarKicker')}
            title={t('playerDossier.radarTitle')}
            subtitle={t('playerDossier.radarSubtitle')}
          />

          <div style={{ width: '100%', height: 245 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="74%" data={profile.percentiles}>
                <PolarGrid stroke="var(--grid-line)" />
                <PolarAngleAxis
                  dataKey="axis"
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }}
                />
                <Tooltip
                  formatter={(value: number) => [`P${value}`, 'Top-5 Cohort']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                />
                <Radar
                  name={player.player_name}
                  dataKey="score"
                  stroke="var(--accent-primary)"
                  strokeWidth={2}
                  fill="var(--accent-primary)"
                  fillOpacity={0.18}
                  isAnimationActive={false}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Pitch Surface Compatibility Breakdown */}
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t('playerDossier.preferredTerrain')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {profile.terrainBreakdown.map((tb) => (
                <div
                  key={tb.surface}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 px-2.5 py-1.5 text-xs"
                >
                  <span className="text-[var(--text-secondary)] truncate" title={tb.surface}>
                    {tb.surface}
                  </span>
                  <span className="font-mono-num font-bold text-[var(--text-primary)]">
                    {tb.rating}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <CardHeader
              kicker={t('playerDossier.positioningKicker')}
              title={t('playerDossier.positioningTitle')}
              subtitle={t('playerDossier.positioningSubtitle')}
              action={
                <Badge tone="neutral" className="font-mono-num">
                  {profile.mostPlayedFormation}
                </Badge>
              }
            />

            {/* Positioning Corridors */}
            <div className="space-y-3">
              {profile.positioningZones.map((zone) => (
                <div key={zone.zone} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">{zone.zone}</span>
                    <span className="font-mono-num text-[var(--text-secondary)]">
                      {zone.sharePct}% · {zone.actionsPer90}/90
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent-primary)]"
                      style={{ width: `${zone.sharePct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Situational Context Splits */}
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t('playerDossier.situationalSplits')}
            </div>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {profile.situationalSplits.map((split) => (
                <div
                  key={split.context}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 p-3 space-y-1"
                >
                  <div className="text-[11px] font-semibold text-[var(--text-muted)] truncate">
                    {split.context}
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-base font-bold font-mono-num text-[var(--text-primary)]">
                      {split.rating}
                    </span>
                    <span className="text-[11px] font-mono-num font-semibold text-[var(--text-secondary)]">
                      {split.outputPer90}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-snug">
                    {split.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* 12-Metric Per-90 Scouting Telemetry + Last 5 Matches Form */}
      <Card className="space-y-5">
        <CardHeader
          kicker={t('playerDossier.goldmineKicker')}
          title={t('playerDossier.goldmineTitle')}
          subtitle={t('playerDossier.goldmineSubtitle')}
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
          {profile.granularMetrics.map((metric) => (
            <div
              key={metric.key}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 p-3 space-y-1.5"
            >
              <div className="text-[11px] font-medium text-[var(--text-muted)] leading-tight truncate">
                {isFr ? metric.labelFr : metric.labelEn}
              </div>
              <div className="text-base font-bold font-mono-num text-[var(--text-primary)]">
                {metric.value}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent-primary)]"
                    style={{ width: `${metric.percentile}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono-num font-semibold text-[var(--text-secondary)]">
                  P{metric.percentile}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t('playerDossier.recentFormTitle')}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {profile.recentForm.map((match) => (
              <div
                key={match.opponent}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                    vs {match.opponent}
                  </span>
                  <Badge
                    tone={match.rating >= 8.0 ? 'positive' : 'neutral'}
                    className="font-mono-num"
                  >
                    {match.rating.toFixed(1)}
                  </Badge>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate">
                  {match.keyAction}
                </div>
                <div className="text-[10px] font-mono-num text-[var(--text-muted)]">
                  {match.distanceKm} km
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
