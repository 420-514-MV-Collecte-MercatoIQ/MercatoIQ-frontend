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
import { formatDate, formatDateTime, formatInteger } from '../../../shared/utils/formatters';
import {
  buildDurationSeries,
  buildLayerVolumeData,
  buildTriggerBreakdownData,
} from '../utils/adminChartData';

const AXIS_TICK = { fill: 'var(--text-muted)', fontSize: 11 };

export function AdminMonitoringCharts({ metrics }: { metrics: AdminMetrics }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const layerData = buildLayerVolumeData(metrics).map((d) => ({
    label: t(`system.layers.${d.layer}`),
    shortLabel: t(`system.layers.${d.layer}`),
    value: d.count,
    displayValue: formatInteger(d.count, lang),
  }));

  const durationData = buildDurationSeries(metrics).map((d) => ({
    ...d,
    dateLabel: formatDate(d.startedAt, lang),
  }));

  const triggerData = buildTriggerBreakdownData(metrics).map((d) => ({
    ...d,
    label: t(`system.triggers.${d.trigger}`),
  }));

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="space-y-3">
        <CardHeader kicker="MEDALLION" title={t('system.charts.layerVolume')} />
        <StripedBarChart
          data={layerData}
          height={260}
          valueLabel={t('system.charts.documents')}
          tickFormatter={(v) => formatInteger(v, lang)}
        />
      </Card>

      <Card className="space-y-3">
        <CardHeader kicker="PIPELINE_LOGS" title={t('system.charts.durationHistory')} />
        <div style={{ width: '100%', height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={durationData} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id="adminDurationGrad" x1="0" y1="0" x2="0" y2="1">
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
                width={44}
                tickFormatter={(v) => `${v} s`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload as (typeof durationData)[number];
                  return (
                    <ChartTooltipCard
                      title={formatDateTime(d.startedAt, lang)}
                      subtitle={d.runId.slice(0, 8)}
                      rows={[
                        { label: t('system.columns.duration'), value: `${d.seconds} s` },
                        {
                          label: t('system.columns.status'),
                          value: t(`system.statuses.${d.status}`),
                          tone: d.status === 'failed' ? 'negative' : 'positive',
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
                fill="url(#adminDurationGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="space-y-3">
        <CardHeader kicker="TRIGGERS" title={t('system.charts.triggerBreakdown')} />
        <div style={{ width: '100%', height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={triggerData} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--grid-line)" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={AXIS_TICK} />
              <YAxis tickLine={false} axisLine={false} tick={AXIS_TICK} width={32} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: 'var(--accent-primary-soft)' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload as (typeof triggerData)[number];
                  return (
                    <ChartTooltipCard
                      title={d.label}
                      rows={[
                        { label: t('system.statuses.success'), value: String(d.success), tone: 'positive' },
                        { label: t('system.statuses.failed'), value: String(d.failed), tone: 'negative' },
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
      </Card>
    </div>
  );
}
