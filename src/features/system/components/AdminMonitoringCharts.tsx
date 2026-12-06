import { useId, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltipCard } from '../../../shared/components/charts/ChartTooltip';
import { StripedBarChart } from '../../../shared/components/charts/StripedBarChart';
import { Card, CardHeader } from '../../../shared/components/ui/Card';
import type { AdminMetrics } from '../../../shared/types/domain.types';
import {
  formatCompactNumber,
  formatDate,
  formatDateTime,
  formatInteger,
} from '../../../shared/utils/formatters';
import {
  buildDurationSeries,
  buildLayerVolumeData,
  buildTriggerBreakdownData,
  type DurationRunDatum,
  type TriggerBreakdownDatum,
} from '../utils/adminChartData';

const AXIS_TICK = { fill: 'var(--text-muted)', fontSize: 11 };

interface DurationChartRow extends DurationRunDatum {
  dateLabel: string;
}

interface TriggerChartRow extends TriggerBreakdownDatum {
  label: string;
}

function DurationHistoryChart({ data, lang }: { data: DurationChartRow[]; lang: string }) {
  const { t } = useTranslation();
  const gradientId = useId();

  if (data.length === 0) {
    return (
      <div className="h-[260px] flex items-center justify-center text-xs text-[var(--text-muted)]">
        {t('system.runsEmpty')}
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.35} />
              <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--grid-line)" />
          <XAxis dataKey="dateLabel" tickLine={false} axisLine={false} tick={AXIS_TICK} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            width={54}
            tickFormatter={(v) => `${v} s`}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0].payload as DurationChartRow;
              return (
                <ChartTooltipCard
                  title={formatDateTime(row.startedAt, lang)}
                  subtitle={row.runId.slice(0, 8)}
                  rows={[
                    { label: t('system.columns.duration'), value: `${row.seconds} s` },
                    {
                      label: t('system.columns.status'),
                      value: t(`system.statuses.${row.status}`),
                      tone: row.status === 'failed' ? 'negative' : 'positive',
                    },
                  ]}
                />
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="seconds"
            stroke="var(--accent-primary)"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function TriggerBreakdownChart({ data }: { data: TriggerChartRow[] }) {
  const { t } = useTranslation();

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--grid-line)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={AXIS_TICK} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            width={32}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: 'var(--accent-primary-soft)' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0].payload as TriggerChartRow;
              return (
                <ChartTooltipCard
                  title={row.label}
                  rows={[
                    {
                      label: t('system.statuses.success'),
                      value: String(row.success),
                      tone: 'positive',
                    },
                    {
                      label: t('system.statuses.failed'),
                      value: String(row.failed),
                      tone: 'negative',
                    },
                  ]}
                />
              );
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-secondary)' }} />
          <Bar
            dataKey="success"
            name={t('system.statuses.success')}
            stackId="runs"
            fill="var(--accent-positive)"
            maxBarSize={44}
            isAnimationActive={false}
          />
          <Bar
            dataKey="failed"
            name={t('system.statuses.failed')}
            stackId="runs"
            fill="var(--accent-negative)"
            radius={[8, 8, 0, 0]}
            maxBarSize={44}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Displays the three operational monitoring charts on the /admin pipeline console:
 * Medallion layer document counts, execution duration trend, and trigger outcomes.
 */
export function AdminMonitoringCharts({ metrics }: { metrics: AdminMetrics }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const layerData = useMemo(
    () =>
      buildLayerVolumeData(metrics).map((d) => ({
        label: t(`system.layers.${d.layer}`),
        shortLabel: t(`system.layers.${d.layer}`),
        value: d.count,
        displayValue: formatInteger(d.count, lang),
      })),
    [metrics, lang, t],
  );

  const durationData = useMemo<DurationChartRow[]>(
    () =>
      buildDurationSeries(metrics).map((d) => ({
        ...d,
        dateLabel: formatDate(d.startedAt, lang),
      })),
    [metrics, lang],
  );

  const triggerData = useMemo<TriggerChartRow[]>(
    () =>
      buildTriggerBreakdownData(metrics).map((d) => ({
        ...d,
        label: t(`system.triggers.${d.trigger}`),
      })),
    [metrics, t],
  );

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="space-y-3">
        <CardHeader kicker="MEDALLION" title={t('system.charts.layerVolume')} />
        <StripedBarChart
          data={layerData}
          height={260}
          valueLabel={t('system.charts.documents')}
          tickFormatter={(v) => formatCompactNumber(v, lang)}
        />
      </Card>

      <Card className="space-y-3">
        <CardHeader kicker="PIPELINE_LOGS" title={t('system.charts.durationHistory')} />
        <DurationHistoryChart data={durationData} lang={lang} />
      </Card>

      <Card className="space-y-3">
        <CardHeader kicker="TRIGGERS" title={t('system.charts.triggerBreakdown')} />
        <TriggerBreakdownChart data={triggerData} />
      </Card>
    </div>
  );
}
