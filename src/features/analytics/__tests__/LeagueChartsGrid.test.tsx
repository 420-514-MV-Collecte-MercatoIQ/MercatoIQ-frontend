import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '../../../i18n';
import { TOP_FIVE_LEAGUES } from '../../../shared/types/constants';
import { LeagueChartsGrid } from '../components/LeagueChartsGrid';

const mockSeries = TOP_FIVE_LEAGUES.map((league) => ({
  league,
  data: [{ id: `${league.id}-1`, name: `Club ${league.id}` }],
  isLoading: false,
  isError: false,
}));

describe('LeagueChartsGrid', () => {
  it('renders all 5 fixed static league chart cards without interactive league filter buttons', () => {
    render(
      <LeagueChartsGrid
        kicker="TOP 5"
        title="Static League Benchmarks"
        series={mockSeries}
        renderChart={(_items, leagueId) => <div data-testid={`chart-${leagueId}`}>{leagueId}</div>}
      />,
    );

    expect(screen.getByText('Static Benchmark')).toBeInTheDocument();
    expect(screen.getByText(/5 leagues/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Filter' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Show all leagues' })).not.toBeInTheDocument();

    for (const league of TOP_FIVE_LEAGUES) {
      expect(screen.getByText(league.label)).toBeInTheDocument();
      expect(screen.getByTestId(`chart-${league.id}`)).toBeInTheDocument();
    }
  });

  it('renders defensive empty state inside cards when a league series has no data', () => {
    const emptyFirst = mockSeries.map((entry, idx) =>
      idx === 0 ? { ...entry, data: [] } : entry,
    );

    render(
      <LeagueChartsGrid
        kicker="TOP 5"
        title="Static League Benchmarks"
        series={emptyFirst}
        renderChart={(_items, leagueId) => <div data-testid={`chart-${leagueId}`}>{leagueId}</div>}
      />,
    );

    expect(screen.getByText('No matching records found')).toBeInTheDocument();
    expect(screen.getByTestId('chart-ES1')).toBeInTheDocument();
  });

  it('renders per-league error state with retry and isolates single-chart render crashes', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const retryFn = vi.fn();
    const partialErrorSeries = mockSeries.map((entry, idx) =>
      idx === 0 ? { ...entry, data: [], isError: true, error: new Error('503'), refetch: retryFn } : entry,
    );

    render(
      <LeagueChartsGrid
        kicker="TOP 5"
        title="Static League Benchmarks"
        series={partialErrorSeries}
        renderChart={(_items, leagueId) => {
          if (leagueId === 'ES1') {
            throw new Error('ES1 chart failure');
          }
          return <div data-testid={`chart-${leagueId}`}>{leagueId}</div>;
        }}
      />,
    );

    expect(screen.getByText('Unable to load chart data for this league.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retryFn).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Unable to render this section')).toBeInTheDocument();
    expect(screen.getByTestId('chart-IT1')).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
