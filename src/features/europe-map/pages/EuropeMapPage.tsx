import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe2 } from 'lucide-react';
import { Badge } from '../../../shared/components/ui/Badge';
import { PageHeader } from '../../../shared/components/ui/PageHeader';
import { useDocumentTitle } from '../../../shared/hooks/useDocumentTitle';
import { TOP_FIVE_LEAGUES } from '../../../shared/types/constants';
import { cn } from '../../../shared/utils/formatters';
import { ClubMapInspector } from '../components/ClubMapInspector';
import { EuropeLeafletMap } from '../components/EuropeLeafletMap';
import { EUROPEAN_CLUBS_GEO, type EuropeanClubGeoProfile } from '../data/europeanClubsGeo';

export function EuropeMapPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('europeMap.title'));

  const [activeLeague, setActiveLeague] = useState<string>('ALL');
  const [selectedClub, setSelectedClub] = useState<EuropeanClubGeoProfile>(EUROPEAN_CLUBS_GEO[5]);

  const filteredClubs = useMemo(
    () =>
      activeLeague === 'ALL'
        ? EUROPEAN_CLUBS_GEO
        : EUROPEAN_CLUBS_GEO.filter((club) => club.competition_id === activeLeague),
    [activeLeague],
  );

  const handleSelectLeague = (leagueId: string) => {
    setActiveLeague(leagueId);
    if (leagueId !== 'ALL' && selectedClub.competition_id !== leagueId) {
      const firstInLeague = EUROPEAN_CLUBS_GEO.find((c) => c.competition_id === leagueId);
      if (firstInLeague) setSelectedClub(firstInLeague);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('europeMap.title')}
        subtitle={t('europeMap.subtitle')}
        actions={
          <Badge tone="neutral" className="py-1.5 px-3">
            <Globe2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{t('europeMap.coverageBadge')}</span>
          </Badge>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleSelectLeague('ALL')}
          className={cn(
            'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer',
            activeLeague === 'ALL'
              ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] shadow-[var(--shadow-pill)]'
              : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]',
          )}
        >
          {t('europeMap.allEurope')}
        </button>
        {TOP_FIVE_LEAGUES.map((league) => (
          <button
            key={league.id}
            type="button"
            onClick={() => handleSelectLeague(league.id)}
            className={cn(
              'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer',
              activeLeague === league.id
                ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] shadow-[var(--shadow-pill)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]',
            )}
          >
            {league.label}
          </button>
        ))}
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7">
          <EuropeLeafletMap
            clubs={filteredClubs}
            selectedClubId={selectedClub.club_id}
            activeLeague={activeLeague}
            onSelectClub={setSelectedClub}
          />
        </div>
        <div className="xl:col-span-5">
          <ClubMapInspector club={selectedClub} />
        </div>
      </div>
    </div>
  );
}
