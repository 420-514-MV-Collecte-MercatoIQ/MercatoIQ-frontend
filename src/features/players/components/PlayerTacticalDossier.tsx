import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  Award,
  Compass,
  Gauge,
  GraduationCap,
  Layers,
  MessageSquareText,
  Mountain,
  ShieldCheck,
} from 'lucide-react';
import { useScoutingCopilotOptional } from '../../copilot/context/ScoutingCopilotContext';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { Card, CardHeader } from '../../../shared/components/ui/Card';
import type { SilverPlayer } from '../../../shared/types/domain.types';
import { formatInteger } from '../../../shared/utils/formatters';
import type { PlayerScoutingProfile } from '../utils/playerScoutingProfile';

interface PlayerTacticalDossierProps {
  player: SilverPlayer;
  profile: PlayerScoutingProfile;
}

export function PlayerTacticalDossier({ player, profile }: PlayerTacticalDossierProps) {
  const { t, i18n } = useTranslation();
  const isFr = i18n.language === 'fr';
  const copilot = useScoutingCopilotOptional();

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--accent-primary)]">
            {t('playerDossier.kicker')}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-0.5">
            {t('playerDossier.title')}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {t('playerDossier.subtitle')}
          </p>
        </div>

        {copilot && (
          <Button
            variant="primary"
            size="sm"
            leftIcon={<MessageSquareText className="h-3.5 w-3.5" />}
            onClick={() =>
              copilot.openCopilot({
                type: 'player',
                id: player.player_id,
                name: player.player_name,
                initialPrompt: t('copilot.playerQuickPrompt', { name: player.player_name }),
              })
            }
          >
            {t('playerDossier.askCopilot')}
          </Button>
        )}
      </div>

      {/* Identity, Academy, Terrain, Formation, Level, Experience & Best Skill */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <DossierFactCard
          icon={<Layers className="h-4 w-4" />}
          label={t('playerDossier.mostPlayedFormation')}
          primary={`${profile.mostPlayedFormation} · ${profile.tacticalRole}`}
          secondary={`${t('playerDossier.secondaryPositions')}: ${profile.secondaryPositions.join(', ')}`}
        />
        <DossierFactCard
          icon={<GraduationCap className="h-4 w-4" />}
          label={t('playerDossier.trainedAt')}
          primary={profile.trainedAt}
          secondary={`${t('playerDossier.competitionLevel')}: ${profile.competitionLevel}`}
        />
        <DossierFactCard
          icon={<Mountain className="h-4 w-4" />}
          label={t('playerDossier.preferredTerrain')}
          primary={profile.preferredTerrain}
          secondary={profile.terrainBreakdown
            .slice(0, 2)
            .map((tb) => `${tb.surface} (${tb.rating}%)`)
            .join(' · ')}
        />
        <DossierFactCard
          icon={<ShieldCheck className="h-4 w-4" />}
          label={t('playerDossier.experience')}
          primary={t('playerDossier.experienceValue', {
            years: profile.yearsExperience,
            matches: formatInteger(profile.seniorMatches, i18n.language),
          })}
          secondary={`${formatInteger(profile.careerMinutes, i18n.language)} ${t('playerDossier.careerMinutes')}`}
        />
        <DossierFactCard
          icon={<Award className="h-4 w-4" />}
          label={t('playerDossier.bestSkill')}
          primary={profile.bestSkill}
          secondary={`${profile.secondarySkill} · ${t('playerDossier.weakFoot')} ${profile.weakFootStars}★`}
        />
        <DossierFactCard
          icon={<Gauge className="h-4 w-4" />}
          label={t('playerDossier.physicalCeiling')}
          primary={`${profile.topSprintKmh} km/h · ${profile.distancePer90Km} km/90`}
          secondary={t('playerDossier.physicalNote')}
        />
      </div>

      {/* Percentile Radar + Positioning Zones & Terrain Adaptability */}
      <div className="grid xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-5 flex flex-col justify-between">
          <CardHeader
            kicker={t('playerDossier.radarKicker')}
            title={t('playerDossier.radarTitle')}
            subtitle={t('playerDossier.radarSubtitle')}
          />
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="74%" data={profile.percentiles}>
                <PolarGrid stroke="var(--grid-line)" />
                <PolarAngleAxis
                  dataKey="axis"
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }}
                />
                <Tooltip
                  formatter={(value: number) => [`${value}th percentile`, 'Top-5 Benchmark']}
                  contentStyle={{
                    borderRadius: '14px',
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
                  strokeWidth={2.4}
                  fill="var(--accent-primary)"
                  fillOpacity={0.22}
                  isAnimationActive={false}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="xl:col-span-7 space-y-6">
          <CardHeader
            kicker={t('playerDossier.positioningKicker')}
            title={t('playerDossier.positioningTitle')}
            subtitle={t('playerDossier.positioningSubtitle')}
            action={
              <Badge tone="neutral" className="gap-1">
                <Compass className="h-3 w-3 text-[var(--accent-primary)]" />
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
                <div className="h-2 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-500"
                    style={{ width: `${zone.sharePct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Situational Context Splits */}
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {t('playerDossier.situationalSplits')}
            </div>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {profile.situationalSplits.map((split) => (
                <div
                  key={split.context}
                  className="rounded-2xl bg-[var(--bg-surface-elevated)]/65 p-3 space-y-1"
                >
                  <div className="text-[11px] font-semibold text-[var(--text-muted)] truncate">
                    {split.context}
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-base font-bold font-mono-num text-[var(--accent-primary)]">
                      {split.rating}
                    </span>
                    <span className="text-[11px] font-mono-num font-semibold text-[var(--text-primary)]">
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

      {/* 12-Metric Deep Granular Goldmine + Last 5 Matches Form */}
      <Card className="space-y-5">
        <CardHeader
          kicker={t('playerDossier.goldmineKicker')}
          title={t('playerDossier.goldmineTitle')}
          subtitle={t('playerDossier.goldmineSubtitle')}
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {profile.granularMetrics.map((metric) => (
            <div
              key={metric.key}
              className="rounded-2xl bg-[var(--bg-surface-elevated)]/60 p-3.5 space-y-1.5"
            >
              <div className="text-[11px] font-medium text-[var(--text-muted)] leading-tight">
                {isFr ? metric.labelFr : metric.labelEn}
              </div>
              <div className="text-lg font-bold font-mono-num text-[var(--text-primary)]">
                {metric.value}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent-positive)]"
                    style={{ width: `${metric.percentile}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono-num font-semibold text-[var(--accent-positive)]">
                  P{metric.percentile}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            {t('playerDossier.recentFormTitle')}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {profile.recentForm.map((match) => (
              <div
                key={match.opponent}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                    vs {match.opponent}
                  </span>
                  <Badge tone={match.rating >= 8.0 ? 'positive' : 'neutral'} className="font-mono-num">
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

function DossierFactCard({
  icon,
  label,
  primary,
  secondary,
}: {
  icon: ReactNode;
  label: string;
  primary: string;
  secondary: string;
}) {
  return (
    <Card padding="md" className="space-y-2">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
        <span className="text-[var(--accent-primary)]">{icon}</span>
        <span>{label}</span>
      </div>
      <div className="text-sm font-bold text-[var(--text-primary)] leading-snug">{primary}</div>
      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{secondary}</p>
    </Card>
  );
}
