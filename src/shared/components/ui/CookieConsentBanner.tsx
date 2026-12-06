import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, X } from 'lucide-react';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { cn } from '../../utils/formatters';
import { Badge } from './Badge';
import { Button } from './Button';
import { Modal } from './Modal';

interface PreferenceToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  locked?: boolean;
  lockedLabel?: string;
  onChange?: (next: boolean) => void;
}

function PreferenceToggleRow({
  title,
  description,
  checked,
  locked = false,
  lockedLabel,
  onChange,
}: PreferenceToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-4">
      <div className="space-y-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-[var(--text-primary)]">{title}</span>
          {locked && lockedLabel && <Badge tone="primary">{lockedLabel}</Badge>}
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={locked}
        onClick={() => onChange?.(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer mt-0.5',
          'disabled:opacity-60 disabled:cursor-not-allowed',
          checked ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-surface-muted)]',
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
            checked ? 'translate-x-6' : 'translate-x-1',
          )}
        />
      </button>
    </div>
  );
}

export function CookieConsentBanner() {
  const { t } = useTranslation();
  const {
    consent,
    isBannerVisible,
    isPreferencesOpen,
    acceptAll,
    declineAll,
    savePreferences,
    dismissBanner,
    openPreferences,
    closePreferences,
  } = useCookieConsent();

  const [prefEnabled, setPrefEnabled] = useState(consent?.preferences ?? true);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(consent?.analytics ?? false);

  useEffect(() => {
    if (isPreferencesOpen) {
      setPrefEnabled(consent?.preferences ?? true);
      setAnalyticsEnabled(consent?.analytics ?? false);
    }
  }, [isPreferencesOpen, consent]);

  return (
    <>
      {isBannerVisible && (
        <aside
          role="dialog"
          aria-live="polite"
          aria-label={t('cookies.title')}
          className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 sm:w-[368px] pointer-events-none"
        >
          <div className="pointer-events-auto relative rounded-2xl bg-[var(--bg-surface)]/96 text-[var(--text-primary)] border border-[var(--border-strong)] shadow-[var(--shadow-float)] backdrop-blur-xl p-5 space-y-3.5 animate-fade-slide-up">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                <h2 className="text-xs font-bold tracking-tight text-[var(--text-primary)]">
                  {t('cookies.title')}
                </h2>
              </div>
              <button
                type="button"
                onClick={dismissBanner}
                aria-label={t('cookies.close')}
                className="-mt-1 -mr-1 h-6 w-6 rounded-full inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {t('cookies.description')}{' '}
              <Link
                to="/privacy"
                onClick={dismissBanner}
                className="font-medium text-[var(--text-primary)] underline underline-offset-2 hover:text-[var(--accent-primary)] transition-colors"
              >
                {t('cookies.privacyLink')}
              </Link>
              {' · '}
              <button
                type="button"
                onClick={openPreferences}
                className="font-medium text-[var(--text-primary)] underline underline-offset-2 hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
              >
                {t('cookies.preferences')}
              </button>
            </p>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={acceptAll}
                className="h-8 px-4 rounded-lg bg-[var(--bg-surface)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/45 hover:bg-[var(--accent-primary)] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {t('cookies.acceptAll')}
              </button>
              <button
                type="button"
                onClick={declineAll}
                className="h-8 px-4 rounded-lg bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] text-xs font-semibold transition-colors cursor-pointer"
              >
                {t('cookies.decline')}
              </button>
            </div>
          </div>
        </aside>
      )}

      <Modal
        open={isPreferencesOpen}
        onClose={closePreferences}
        title={t('cookies.modalTitle')}
        subtitle={t('cookies.modalSubtitle')}
        size="md"
      >
        <div className="space-y-3">
          <PreferenceToggleRow
            title={t('cookies.categories.essentialTitle')}
            description={t('cookies.categories.essentialDesc')}
            checked
            locked
            lockedLabel={t('cookies.alwaysActive')}
          />
          <PreferenceToggleRow
            title={t('cookies.categories.preferencesTitle')}
            description={t('cookies.categories.preferencesDesc')}
            checked={prefEnabled}
            onChange={setPrefEnabled}
          />
          <PreferenceToggleRow
            title={t('cookies.categories.analyticsTitle')}
            description={t('cookies.categories.analyticsDesc')}
            checked={analyticsEnabled}
            onChange={setAnalyticsEnabled}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-6 mt-6 border-t border-[var(--border-subtle)]">
          <Button variant="ghost" size="sm" onClick={declineAll}>
            {t('cookies.decline')}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              savePreferences({ preferences: prefEnabled, analytics: analyticsEnabled })
            }
          >
            {t('cookies.savePreferences')}
          </Button>
          <Button variant="primary" size="sm" onClick={acceptAll}>
            {t('cookies.acceptAll')}
          </Button>
        </div>
      </Modal>
    </>
  );
}
