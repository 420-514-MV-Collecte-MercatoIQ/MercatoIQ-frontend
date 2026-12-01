import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Database,
  Radar,
  ShieldCheck,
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

const HERO_CLUB_PARTNERS = [
  { club_id: 418, name: 'Real Madrid', short: 'Real Madrid' },
  { club_id: 11, name: 'Arsenal FC', short: 'Arsenal' },
  { club_id: 583, name: 'Paris Saint-Germain', short: 'PSG' },
  { club_id: 27, name: 'FC Bayern Munich', short: 'Bayern' },
  { club_id: 46, name: 'Inter Milan', short: 'Inter' },
  { club_id: 15, name: 'Bayer 04 Leverkusen', short: 'Leverkusen' },
  { club_id: 131, name: 'FC Barcelona', short: 'Barcelona' },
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

      {/* Full-width luminous silk-mesh editorial hero */}
      <section className="hero-silk-mesh border-b border-[var(--border-subtle)] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-14">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-6 space-y-7">
              <div className="space-y-4">
                <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                  {t('landing.badge')}
                </span>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--text-primary)]">
                  {t('landing.heroTitle')}
                </h1>

                <p className="text-base text-[var(--text-secondary)] max-w-lg leading-relaxed">
                  {t('landing.heroSubtitle')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link to="/dashboard">
                  <Button
                    size="lg"
                    variant="primary"
                    className="!rounded-xl !px-6"
                  >
                    {t('landing.ctaPrimary')}
                  </Button>
                </Link>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={handleTryDemo}
                  className="!rounded-xl !bg-[var(--bg-surface)] !text-[var(--text-primary)] !border-[var(--border-strong)] shadow-sm hover:!shadow-md"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  {t('landing.ctaDemo')}
                </Button>
              </div>

              <div className="pt-2 space-y-2.5">
                <div className="flex items-center -space-x-1.5">
                  {HERO_CLUB_PARTNERS.slice(0, 4).map((club) => (
                    <div
                      key={club.club_id}
                      className="h-9 w-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm flex items-center justify-center p-1"
                    >
                      <ClubCrest clubId={club.club_id} clubName={club.name} size="sm" />
                    </div>
                  ))}
                </div>
                <div>
                  <div className="text-2xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                    48.6k+ {t('dashboard.appearancesAnalyzed')}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 max-w-sm">
                    {t('landing.pillarsSubtitle')}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Smooth Showcase Preview with Floating Glass Cards */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-[440px]">
                {/* Main Smooth Elevated Frame */}
                <div className="rounded-[2.25rem] bg-[var(--bg-surface)] border border-[var(--border-strong)]/80 p-6 sm:p-7 shadow-[var(--shadow-float)] space-y-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-medium text-[var(--text-muted)]">
                        {t('clubRoi.title')}
                      </div>
                      <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                        Top-5 League Efficiency
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                        +182.4%
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--accent-positive)] font-mono-num">
                        +18.2% YoY
                      </div>
                    </div>
                  </div>

                  {/* Smooth Curved SVG Area Chart */}
                  <div className="relative pt-2">
                    <svg
                      viewBox="0 0 360 118"
                      className="w-full h-28 overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="heroCurveFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 8 88 C 52 84, 78 52, 122 56 C 168 60, 198 22, 248 28 C 292 33, 322 14, 352 10 L 352 110 L 8 110 Z"
                        fill="url(#heroCurveFill)"
                      />
                      <path
                        d="M 8 88 C 52 84, 78 52, 122 56 C 168 60, 198 22, 248 28 C 292 33, 322 14, 352 10"
                        fill="none"
                        stroke="var(--accent-secondary)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="248"
                        cy="28"
                        r="4.5"
                        fill="var(--bg-surface)"
                        stroke="var(--accent-negative)"
                        strokeWidth="2.5"
                      />
                    </svg>
                    <div className="flex justify-between text-[10px] font-medium text-[var(--text-muted)] px-1 pt-1">
                      <span>2019</span>
                      <span>2020</span>
                      <span>2021</span>
                      <span>2022</span>
                      <span>2023</span>
                      <span>2024</span>
                    </div>
                  </div>

                  {/* Clean Club Rows */}
                  <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
                    <div className="text-xs font-semibold text-[var(--text-primary)]">
                      {t('clubExplorer.title')}
                    </div>
                    {[
                      { id: 15, name: 'Bayer 04 Leverkusen', meta: 'L1 · 2024/25', val: '+182.4%', pos: true },
                      { id: 11, name: 'Arsenal FC', meta: 'GB1 · 2024/25', val: '+114.8%', pos: true },
                      { id: 418, name: 'Real Madrid', meta: 'ES1 · 2024/25', val: '+96.2%', pos: true },
                    ].map((row) => (
                      <div
                        key={row.id}
                        className="flex items-center justify-between gap-3 py-1.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ClubCrest clubId={row.id} clubName={row.name} size="sm" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                              {row.name}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">{row.meta}</div>
                          </div>
                        </div>
                        <span className="text-xs font-semibold font-mono-num text-[var(--accent-positive)]">
                          {row.val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating Stat Card (Right) */}
                <div className="hidden sm:block absolute -right-8 top-28 rounded-2xl bg-[var(--bg-surface)]/95 backdrop-blur-md border border-[var(--border-subtle)] px-4 py-3 shadow-[var(--shadow-float)]">
                  <div className="text-[10px] font-medium text-[var(--text-muted)]">
                    {t('clubRoi.columns.valueGain')}
                  </div>
                  <div className="text-lg font-bold tracking-tight text-[var(--text-primary)] tabular-nums mt-0.5">
                    €142.8M
                  </div>
                  <div className="text-[10px] text-[var(--accent-positive)] font-medium mt-0.5">
                    +€24.1M vs prior window
                  </div>
                </div>

                {/* Floating Split Card (Left) */}
                <div className="hidden sm:block absolute -left-8 bottom-24 rounded-2xl bg-[var(--bg-surface)]/95 backdrop-blur-md border border-[var(--border-subtle)] px-4 py-3 shadow-[var(--shadow-float)] w-44">
                  <div className="text-[10px] font-medium text-[var(--text-muted)] mb-1.5">
                    {t('scouting.columns.ratio')}
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden flex">
                    <div className="h-full w-3/5 bg-[#6366f1]" />
                    <div className="h-full w-2/5 bg-[var(--accent-positive)]" />
                  </div>
                  <div className="flex items-center justify-between mt-2 text-xs font-bold font-mono-num text-[var(--text-primary)]">
                    <span>U23 Fair</span>
                    <span>1.71x</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Club Logo Strip */}
          <div className="mt-14 pt-8 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-6 sm:gap-8">
              {HERO_CLUB_PARTNERS.map((club) => (
                <Link
                  key={club.club_id}
                  to="/dashboard"
                  className="inline-flex items-center gap-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors opacity-85 hover:opacity-100"
                >
                  <ClubCrest clubId={club.club_id} clubName={club.name} size="sm" />
                  <span className="text-sm font-semibold tracking-tight">{club.short}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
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
                  <Card className="h-full flex flex-col justify-between gap-5 group-hover:-translate-y-0.5 group-hover:shadow-[var(--shadow-float)] transition-all">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center justify-center text-[var(--accent-primary)]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="font-mono-num text-[11px] px-2.5 py-0.5 rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] font-medium">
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
                <Badge tone="neutral">/players · /transfers</Badge>
              </div>
              <h3 className="text-base font-bold">{t('landing.stackCard1Title')}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t('landing.stackCard1Desc')}
              </p>
            </Card>
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <ShieldCheck className="h-5 w-5 text-[var(--accent-positive)]" />
                <Badge tone="neutral">/auth/login · /register</Badge>
              </div>
              <h3 className="text-base font-bold">{t('landing.stackCard2Title')}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t('landing.stackCard2Desc')}
              </p>
            </Card>
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <Activity className="h-5 w-5 text-[var(--accent-secondary)]" />
                <Badge tone="neutral">/health · /admin</Badge>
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
