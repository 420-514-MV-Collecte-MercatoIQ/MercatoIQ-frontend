import { describe, expect, it } from 'vitest';
import { DEMO_ADMIN_METRICS } from '../../../shared/mocks/adminFixtures';
import type { AdminMetrics, PipelineLog } from '../../../shared/types/domain.types';
import {
  buildDurationSeries,
  buildLayerVolumeData,
  buildTriggerBreakdownData,
} from '../utils/adminChartData';

function makeRun(idx: number, durationMs = 1000): PipelineLog {
  return {
    run_id: `run-${idx}`,
    trigger_type: 'manual',
    layer: 'all',
    status: 'success',
    started_at: `2026-12-01T00:${String(idx).padStart(2, '0')}:00.000Z`,
    duration_ms: durationMs,
    records_processed: 100,
    error_message: null,
  };
}

describe('admin chart data', () => {
  it('maps document counts per medallion layer in order', () => {
    expect(buildLayerVolumeData(DEMO_ADMIN_METRICS)).toEqual([
      { layer: 'bronze', count: 105420 },
      { layer: 'silver', count: 98500 },
      { layer: 'gold', count: 1260 },
    ]);
  });

  it('orders runs oldest first and converts ms to seconds', () => {
    const series = buildDurationSeries(DEMO_ADMIN_METRICS);
    expect(series).toHaveLength(8);
    expect(series[0].startedAt < series[7].startedAt).toBe(true);
    expect(series[7].seconds).toBe(84.2);
  });

  it('returns success and failed counts for each trigger type', () => {
    expect(buildTriggerBreakdownData(DEMO_ADMIN_METRICS)).toEqual([
      { trigger: 'cron', success: 3, failed: 1 },
      { trigger: 'manual', success: 2, failed: 0 },
      { trigger: 'crud', success: 1, failed: 1 },
    ]);
  });

  it('clamps invalid or negative durations to 0 seconds and caps history at 20 runs', () => {
    const runs = Array.from({ length: 25 }, (_, i) =>
      makeRun(i, i === 0 ? -500 : i === 1 ? Number.NaN : 2550),
    );
    const partialMetrics = {
      ...DEMO_ADMIN_METRICS,
      recentRuns: runs,
    };

    const series = buildDurationSeries(partialMetrics);
    expect(series).toHaveLength(20);
    expect(series[series.length - 1].runId).toBe('run-0');
    expect(series[series.length - 1].seconds).toBe(0);
    expect(series[series.length - 2].seconds).toBe(0);
  });

  it('defaults gracefully when counts, runs, or triggerBreakdown are missing', () => {
    const emptyMetrics = {} as AdminMetrics;

    expect(buildLayerVolumeData(emptyMetrics)).toEqual([
      { layer: 'bronze', count: 0 },
      { layer: 'silver', count: 0 },
      { layer: 'gold', count: 0 },
    ]);
    expect(buildDurationSeries(emptyMetrics)).toEqual([]);
    expect(buildTriggerBreakdownData(emptyMetrics)).toEqual([
      { trigger: 'cron', success: 0, failed: 0 },
      { trigger: 'manual', success: 0, failed: 0 },
      { trigger: 'crud', success: 0, failed: 0 },
    ]);
  });
});
