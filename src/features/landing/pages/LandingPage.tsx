import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Database,
  Radar,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { PublicNavbar } from '../../../shared/components/layout/PublicNavbar';
import { Footer } from '../../../shared/components/layout/Footer';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { Badge } from '../../../shared/components/ui/Badge';
import { ClubCrest } from '../../../shared/components/ui/ClubCrest';
import { useDemoMode } from '../../../shared/context/DemoModeContext';

const FEATURED_HERO_CLUBS = [
  { club_id: 418, name: 'Real Madrid', code: 'ES1' },
  { club_id: 11, name: 'Arsenal FC', code: 'GB1' },
  { club_id: 583, name: 'Paris Saint-Germain', code: 'FR1' },
  { club_id: 46, name: 'Inter Milan', code: 'IT1' },
  { club_id: 27, name: 'FC Bayern Munich', code: 'L1' },
  { club_id: 15, name: 'Bayer 04 Leverkusen', code: 'L1' },
];

export function LandingPage() {
  const { t } = useTranslation();
  const { enableDemoMode } = useDemoMode();
  const navigate = useNavigate();

  const handleTryDemo = () => {
    enableDemoMode();
    navigate('/dashboard');
  };

  const pillars = [
    {
      to: '/club-roi',
      icon: BarChart3,
      title: t('landing.pillar1Title'),
      desc: t('landing.pillar1Desc'),
      tag: '/club-roi',
      metric: '+182.4%',
      metricLabel: 'Leverkusen ROI',
    },
    {
      to: '/scouting',
      icon: Radar,
      title: t('landing.pillar2Title'),
      desc: t('landing.pillar2Desc'),
      tag: '/scouting-u23',
      metric: '1.71x',
      metricLabel: 'ML Undervalue',
    },
    {
      to: '/ucl-vs-domestic',
      icon: Trophy,
      title: t('landing.pillar3Title'),
      desc: t('landing.pillar3Desc'),
      tag: '/ucl-vs-domestic',
      metric: '+0.41',
      metricLabel: 'UCL G/90 Δ',
    },
    {
      to: '/super-subs',
      icon: Zap,
      title: t('landing.pillar4Title'),
      desc: t('landing.pillar4Desc'),
      tag: '/super-subs',
      metric: '94.2',
      metricLabel: 'Impact Index',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-16">
        {/* Executive Hero Card */}
        <section className="relative overflow-hidden rounded-3xl p-8 sm:p-14 bg-[#0f172a] border border-white/10 text-white shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.28),transparent_55%)] pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.12),transparent_55%)] pointer-events-none" />

          <div className="relative z-10 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 bg-white/8 border border-white/15 text-xs font-semibold tracking-wide text-white/90">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>{t('landing.badge')}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                {t('landing.heroTitle')}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                {t('landing.heroSubtitle')}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/dashboard">
                  <Button
                    size="lg"
                    className="!bg-white !text-[#0f172a] hover:!bg-slate-100"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {t('landing.ctaPrimary')}
                  </Button>
                </Link>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={handleTryDemo}
                  className="!bg-white/10 !text-white !border-white/20 hover:!bg-white/15"
                  leftIcon={<Sparkles className="h-4 w-4 text-emerald-400" />}
                >
                  {t('landing.ctaDemo')}
                </Button>
                <Link to="/login">
                  <Button
                    size="lg"
                    variant="ghost"
                    className="!text-slate-300 hover:!text-white hover:!bg-white/10"
                  >
                    {t('landing.ctaSecondary')}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Club Coverage & Intelligence Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#161e31]/90 border border-white/10 backdrop-blur-xl p-6 space-y-5 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xs uppercase tracking-[0.14em] text-slate-400">
                    GOLD INTELLIGENCE COVERAGE
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 font-mono-num">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    2012–2025
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/5 p-3.5 border border-white/10">
                    <div className="text-[11px] uppercase tracking-wider text-slate-400">
                      {t('dashboard.appearancesAnalyzed')}
                    </div>
                    <div className="font-display text-3xl font-bold mt-1 tabular-nums">48.6K</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3.5 border border-white/10">
                    <div className="text-[11px] uppercase tracking-wider text-slate-400">
                      {t('dashboard.topRoiClub')}
                    </div>
                    <div className="font-display text-3xl font-bold text-emerald-400 mt-1 tabular-nums">
                      +182%
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    {t('clubExplorer.kicker')}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {FEATURED_HERO_CLUBS.map((club) => (
                      <Link
                        key={club.club_id}
                        to="/dashboard"
                        className="flex flex-col items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 p-2.5 transition-colors"
                      >
                        <ClubCrest
                          clubId={club.club_id}
                          clubName={club.name}
                          size="sm"
                          className="!bg-white/10 !border-white/15"
                        />
                        <span className="text-[11px] font-medium text-slate-200 truncate max-w-full">
                          {club.name.split(' ')[0]}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Four Gold Analytical Engines */}
        <section id="pillars" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                {t('landing.pillarsTitle')}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
                {t('landing.pillarsSubtitle')}
              </p>
            </div>
            <Link to="/dashboard">
              <Button variant="secondary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                {t('nav.openApp')}
              </Button>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link key={pillar.to} to={pillar.to} className="group">
                  <Card className="h-full flex flex-col justify-between gap-5 group-hover:border-[var(--accent-primary)] transition-all">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="h-10 w-10 rounded-2xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-mono-num text-[11px] px-2.5 py-1 rounded-full bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)] font-semibold">
                          {pillar.tag}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[var(--text-primary)]">
                        {pillar.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[var(--border-subtle)] flex items-baseline justify-between">
                      <span className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                        {pillar.metric}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">{pillar.metricLabel}</span>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Backend Architecture Capabilities */}
        <section id="architecture" className="space-y-6 pb-8">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('landing.stackTitle')}
          </h2>
          <div className="grid md:grid-cols-3 gap-5">
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <Database className="h-5 w-5 text-[var(--accent-primary)]" />
                <Badge tone="primary">/players · /transfers</Badge>
              </div>
              <h3 className="text-base font-bold">{t('landing.stackCard1Title')}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t('landing.stackCard1Desc')}
              </p>
            </Card>
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <ShieldCheck className="h-5 w-5 text-[var(--accent-positive)]" />
                <Badge tone="positive">/auth/login · /register</Badge>
              </div>
              <h3 className="text-base font-bold">{t('landing.stackCard2Title')}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t('landing.stackCard2Desc')}
              </p>
            </Card>
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <Activity className="h-5 w-5 text-[var(--accent-secondary)]" />
                <Badge tone="secondary">/health · /admin</Badge>
              </div>
              <h3 className="text-base font-bold">{t('landing.stackCard3Title')}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t('landing.stackCard3Desc')}
              </p>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
