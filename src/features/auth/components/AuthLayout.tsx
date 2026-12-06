import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { warmUpApi } from '../../../shared/api/httpClient';
import { BrandLogo } from '../../../shared/components/layout/BrandLogo';
import { LanguageToggle } from '../../../shared/components/ui/LanguageToggle';
import { ThemeToggle } from '../../../shared/components/ui/ThemeToggle';
import { cn } from '../../../shared/utils/formatters';

interface AuthLayoutProps {
  title?: string;
  children: ReactNode;
  belowCard?: ReactNode;
  background?: ReactNode;
  cardHeader?: ReactNode;
  cardDecor?: ReactNode;
  cardClassName?: string;
  hideHeaderLogo?: boolean;
}

export function AuthLayout({
  title,
  children,
  belowCard,
  background,
  cardHeader,
  cardDecor,
  cardClassName,
  hideHeaderLogo = false,
}: AuthLayoutProps) {
  const { t } = useTranslation();

  useEffect(() => {
    warmUpApi();
  }, []);

  return (
    <div className="relative overflow-hidden min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {background}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        {hideHeaderLogo ? <span /> : <BrandLogo to="/" />}
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-6">
        <div className="w-full max-w-[440px] space-y-6">
          <div
            className={cn(
              'surface-card relative overflow-hidden rounded-2xl p-8 sm:p-10',
              cardClassName,
            )}
          >
            {cardDecor}
            <div className="relative z-10 space-y-6">
              {cardHeader ??
                (title && (
                  <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                    {title}
                  </h1>
                ))}
              {children}
            </div>
          </div>
          {belowCard}
        </div>
      </main>

      <footer
        className={cn(
          'relative z-10 py-5 px-6 text-center text-xs',
          background
            ? 'font-medium text-[var(--text-primary)]/85'
            : 'text-[var(--text-muted)]',
        )}
      >
        <Link to="/terms" className="hover:text-[var(--text-primary)] hover:underline transition-colors">
          {t('legal.termsTitle')}
        </Link>
        {' · '}
        <Link to="/privacy" className="hover:text-[var(--text-primary)] hover:underline transition-colors">
          {t('legal.privacyTitle')}
        </Link>
        {' · '}
        <Link to="/contact" className="hover:text-[var(--text-primary)] hover:underline transition-colors">
          {t('footer.contact')}
        </Link>
      </footer>
    </div>
  );
}
