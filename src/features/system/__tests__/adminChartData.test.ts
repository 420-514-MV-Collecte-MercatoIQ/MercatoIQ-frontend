import { describe, expect, it } from 'vitest';
import { DEMO_ADMIN_METRICS } from '../../../shared/mocks/adminFixtures';
import {
  buildDurationSeries,
  buildLayerVolumeData,
  buildTriggerBreakdownData,
} from '../utils/adminChartData';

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
});
