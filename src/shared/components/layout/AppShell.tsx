import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, User, X } from 'lucide-react';
import { useAuth } from '../../../features/auth/context/AuthContext';
import { ScoutingCopilotWidget } from '../../../features/copilot/components/ScoutingCopilotWidget';
import { isAdminSubdomain } from '../../utils/adminDomain';
import { cn } from '../../utils/formatters';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { BrandLogo } from './BrandLogo';
import { Footer } from './Footer';
import { TacticalPitchBackdrop } from './TacticalPitchBackdrop';
import { UserSessionMenu } from './UserSessionMenu';
import {
  APP_NAV_SECTIONS,
  getActiveNavSection,
} from './navigationConfig';

export function AppShell() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSection = getActiveNavSection(location.pathname);
  const showSubNav = Boolean(activeSection && activeSection.items.length > 1);

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <TacticalPitchBackdrop />
      <header className="sticky top-0 z-40 w-full bg-[var(--bg-surface)]/88 backdrop-blur-md border-b border-[var(--border-subtle)]">
        {/* Primary Top Navigation Bar */}
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden h-8 w-8 sm:h-9 sm:w-9 rounded-full inline-flex items-center justify-center bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <BrandLogo to="/dashboard" />
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1.5"
          >
            {APP_NAV_SECTIONS.map((section) => {
              const isSectionActive = activeSection?.id === section.id;
              return (
                <NavLink
                  key={section.id}
                  to={section.defaultTo}
                  onClick={(e) => e.currentTarget.blur()}
                  className={cn(
                    'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]',
                    isSectionActive
                      ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] shadow-[var(--shadow-pill)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]',
                  )}
                >
                  {t(section.labelKey)}
                </NavLink>
              );
            })}
          </nav>

          <UserSessionMenu />
        </div>

        {/* Contextual Sub-Navbar */}
        {showSubNav && activeSection && (
          <div className="hidden lg:block border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45">
            <nav
              aria-label="Section sub-navigation"
              className="max-w-[1400px] mx-auto px-6 h-10 flex items-center gap-1"
            >
              {activeSection.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={(e) => e.currentTarget.blur()}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap',
                        isActive
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs border border-[var(--border-subtle)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]/60',
                      )
                    }
                  >
                    <Icon className="h-3.5 w-3.5 opacity-80" />
                    <span>{t(item.labelKey)}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 space-y-3 max-h-[75vh] overflow-y-auto">
            {APP_NAV_SECTIONS.map((section) => (
              <div key={section.id} className="space-y-1">
                {section.items.length > 1 && (
                  <div className="px-3.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {t(section.labelKey)}
                  </div>
                )}
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all',
                          isActive
                            ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)]',
                        )
                      }
                    >
                      <Icon className="h-4 w-4" />
                      <span>{t(item.labelKey)}</span>
                    </NavLink>
                  );
                })}
              </div>
            ))}
            {isAuthenticated && (
              <NavLink
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all',
                    isActive
                      ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)]',
                  )
                }
              >
                <User className="h-4 w-4" />
                <span>{t('nav.profile')}</span>
              </NavLink>
            )}
          </div>
        )}
      </header>

      <div className="relative z-10 flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <main className="min-w-0">
          <ErrorBoundary variant="section" resetKeys={[location.pathname]}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>

      <div className="relative z-10">
        <Footer compact />
      </div>
      {!isAdminSubdomain() && !location.pathname.startsWith('/admin') && (
        <ScoutingCopilotWidget />
      )}
    </div>
  );
}
