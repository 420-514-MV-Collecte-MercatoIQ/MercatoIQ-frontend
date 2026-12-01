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
          className="fixed bottom-4 left-4 right-4 z-50 flex justify-center pointer-events-none"
        >
          <div className="pointer-events-auto relative w-full max-w-5xl rounded-2xl bg-[#181b20]/96 text-white border border-white/12 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.68)] backdrop-blur-xl px-5 py-5 sm:px-7 sm:py-5 animate-fade-slide-up">
            <button
              type="button"
              onClick={dismissBanner}
              aria-label={t('cookies.close')}
              className="absolute top-3 right-3 h-7 w-7 rounded-full inline-flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pr-6 lg:pr-7">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#b8ff3b] shrink-0" />
                  <h2 className="text-sm sm:text-base font-bold tracking-tight text-white">
                    {t('cookies.title')}
                  </h2>
                </div>
                <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed">
                  {t('cookies.description')}
                </p>
                <div className="pt-0.5">
                  <Link
                    to="/privacy"
                    onClick={dismissBanner}
                    className="text-xs font-medium text-white/85 underline underline-offset-4 hover:text-white transition-colors"
                  >
                    {t('cookies.privacyLink')}
                  </Link>
                </div>
              </div>

              <div className="flex flex-col gap-2 w-full sm:w-auto lg:min-w-[290px] shrink-0">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={declineAll}
                    className="h-9 px-4 rounded-xl bg-white/95 text-[#111317] text-xs font-semibold hover:bg-white transition-colors cursor-pointer"
                  >
                    {t('cookies.decline')}
                  </button>
                  <button
                    type="button"
                    onClick={acceptAll}
                    className="h-9 px-4 rounded-xl bg-white text-[#111317] text-xs font-bold hover:bg-[#f1f5f9] transition-colors cursor-pointer"
                  >
                    {t('cookies.acceptAll')}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="h-9 px-4 rounded-xl bg-white/95 text-[#111317] text-xs font-semibold hover:bg-white transition-colors cursor-pointer w-full"
                >
                  {t('cookies.preferences')}
                </button>
              </div>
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
