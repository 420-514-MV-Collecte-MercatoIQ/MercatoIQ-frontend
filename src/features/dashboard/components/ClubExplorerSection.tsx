import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { MousePointerClick, Search } from 'lucide-react';
import { getClubs } from '../../../shared/api/referenceApi';
import { Badge } from '../../../shared/components/ui/Badge';
import { Card } from '../../../shared/components/ui/Card';
import { ClubCrest } from '../../../shared/components/ui/ClubCrest';
import { useDemoMode } from '../../../shared/context/DemoModeContext';
import { DEMO_CLUBS } from '../../../shared/mocks/referenceFixtures';
import { TOP_FIVE_LEAGUES } from '../../../shared/types/constants';
import type { ReferenceClub } from '../../../shared/types/domain.types';
import { cn } from '../../../shared/utils/formatters';
import { ClubAnalyticsPanel } from './ClubAnalyticsPanel';

export function ClubExplorerSection() {
  const { t } = useTranslation();
  const { isDemoMode } = useDemoMode();

  const [selectedLeague, setSelectedLeague] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClub, setSelectedClub] = useState<ReferenceClub | null>(null);

  const clubsQuery = useQuery({
    queryKey: ['clubs', 'explorer', isDemoMode],
    queryFn: async () => {
      try {
        const res = await getClubs({ page: 1, limit: 100 });
        return res.data.length > 0 ? res.data : DEMO_CLUBS;
      } catch {
        return DEMO_CLUBS;
      }
    },
    staleTime: 60_000,
  });

  const allClubs = clubsQuery.data ?? DEMO_CLUBS;

  const visibleClubs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allClubs.filter((club) => {
      if (selectedLeague !== 'ALL' && club.domestic_competition_id !== selectedLeague) {
        return false;
      }
      if (q && !club.name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allClubs, selectedLeague, searchTerm]);

  return (
    <section className="space-y-4" aria-label={t('clubExplorer.title')}>
      <Card className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="font-display text-[11px] uppercase tracking-[0.14em] text-[var(--accent-primary)] font-bold">
              {t('clubExplorer.kicker')}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {t('clubExplorer.title')}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              {t('clubExplorer.subtitle')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative w-full sm:w-56">
              <Search className="h-3.5 w-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('clubExplorer.searchPlaceholder')}
                aria-label={t('clubExplorer.searchPlaceholder')}
                className="w-full h-9 pl-8 pr-3 rounded-full text-xs bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedLeague('ALL')}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer',
                  selectedLeague === 'ALL'
                    ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] shadow-[var(--shadow-pill)]'
                    : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {t('common.all')}
              </button>
              {TOP_FIVE_LEAGUES.map((league) => (
                <button
                  key={league.id}
                  type="button"
                  onClick={() => setSelectedLeague(league.id)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap',
                    selectedLeague === league.id
                      ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] shadow-[var(--shadow-pill)]'
                      : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  {league.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {visibleClubs.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--text-muted)]">
            {t('clubSelect.noResults')}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3">
            {visibleClubs.map((club) => {
              const isSelected = selectedClub?.club_id === club.club_id;
              return (
                <button
                  key={club.club_id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedClub((prev) => (prev?.club_id === club.club_id ? null : club))
                  }
                  className={cn(
                    'group flex flex-col items-center justify-between gap-2.5 rounded-2xl p-3.5 text-center border transition-all duration-200 cursor-pointer',
                    isSelected
                      ? 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] shadow-[var(--shadow-pill)] -translate-y-0.5'
                      : 'bg-[var(--bg-surface-elevated)]/65 border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] hover:-translate-y-0.5',
                  )}
                >
                  <ClubCrest
                    clubId={club.club_id}
                    clubName={club.name}
                    size="md"
                    className={cn(
                      'transition-transform duration-200 group-hover:scale-105',
                      isSelected && 'border-[var(--accent-primary)]/40 bg-[var(--bg-surface)]',
                    )}
                  />
                  <div className="w-full space-y-1 min-w-0">
                    <span className="block text-xs font-semibold text-[var(--text-primary)] truncate">
                      {club.name}
                    </span>
                    {club.domestic_competition_id && (
                      <Badge
                        tone={isSelected ? 'primary' : 'neutral'}
                        className="text-[10px] px-2 py-0 font-mono-num"
                      >
                        {club.domestic_competition_id}
                      </Badge>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {!selectedClub && (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-elevated)]/35 px-4 py-3 text-xs text-[var(--text-secondary)]">
            <MousePointerClick className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            <span>{t('clubExplorer.selectPrompt')}</span>
          </div>
        )}
      </Card>

      {selectedClub && (
        <ClubAnalyticsPanel club={selectedClub} onClose={() => setSelectedClub(null)} />
      )}
    </section>
  );
}
