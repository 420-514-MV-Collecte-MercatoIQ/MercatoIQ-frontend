import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { safeStorageGet, safeStorageSet } from '../utils/storage';

export const COOKIE_CONSENT_STORAGE_KEY = 'mercatoiq_cookie_consent';

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

interface CookieConsentContextValue {
  consent: CookiePreferences | null;
  isBannerVisible: boolean;
  isPreferencesOpen: boolean;
  acceptAll: () => void;
  declineAll: () => void;
  savePreferences: (selection: { preferences: boolean; analytics: boolean }) => void;
  dismissBanner: () => void;
  openPreferences: () => void;
  closePreferences: () => void;
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

function readStoredConsent(): CookiePreferences | null {
  const raw = safeStorageGet(COOKIE_CONSENT_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (
      parsed &&
      typeof parsed.preferences === 'boolean' &&
      typeof parsed.analytics === 'boolean' &&
      typeof parsed.updatedAt === 'string'
    ) {
      return {
        essential: true,
        preferences: parsed.preferences,
        analytics: parsed.analytics,
        updatedAt: parsed.updatedAt,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<CookiePreferences | null>(() => readStoredConsent());
  const [dismissed, setDismissed] = useState(false);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

  const persistConsent = useCallback((preferences: boolean, analytics: boolean) => {
    const next: CookiePreferences = {
      essential: true,
      preferences,
      analytics,
      updatedAt: new Date().toISOString(),
    };
    safeStorageSet(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(next));
    setConsent(next);
    setDismissed(true);
    setIsPreferencesOpen(false);
  }, []);

  const acceptAll = useCallback(() => {
    persistConsent(true, true);
  }, [persistConsent]);

  const declineAll = useCallback(() => {
    persistConsent(false, false);
  }, [persistConsent]);

  const savePreferences = useCallback(
    (selection: { preferences: boolean; analytics: boolean }) => {
      persistConsent(selection.preferences, selection.analytics);
    },
    [persistConsent],
  );

  const dismissBanner = useCallback(() => {
    setDismissed(true);
  }, []);

  const openPreferences = useCallback(() => {
    setIsPreferencesOpen(true);
  }, []);

  const closePreferences = useCallback(() => {
    setIsPreferencesOpen(false);
  }, []);

  const isBannerVisible = consent === null && !dismissed && !isPreferencesOpen;

  const value = useMemo<CookieConsentContextValue>(
    () => ({
      consent,
      isBannerVisible,
      isPreferencesOpen,
      acceptAll,
      declineAll,
      savePreferences,
      dismissBanner,
      openPreferences,
      closePreferences,
    }),
    [
      consent,
      isBannerVisible,
      isPreferencesOpen,
      acceptAll,
      declineAll,
      savePreferences,
      dismissBanner,
      openPreferences,
      closePreferences,
    ],
  );

  return (
    <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>
  );
}

export function useCookieConsent(): CookieConsentContextValue {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error('useCookieConsent must be used within CookieConsentProvider');
  }
  return ctx;
}
