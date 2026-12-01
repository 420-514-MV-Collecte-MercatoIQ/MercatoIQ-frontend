import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../../../../i18n';
import {
  COOKIE_CONSENT_STORAGE_KEY,
  CookieConsentProvider,
} from '../../../context/CookieConsentContext';
import { CookieConsentBanner } from '../CookieConsentBanner';

function renderBanner() {
  return render(
    <MemoryRouter>
      <CookieConsentProvider>
        <CookieConsentBanner />
      </CookieConsentProvider>
    </MemoryRouter>,
  );
}

describe('CookieConsentBanner', () => {
  beforeEach(() => {
    window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
  });

  it('pops up immediately when no stored consent exists', () => {
    renderBanner();

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Your cookie & privacy preferences')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decline' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept All' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cookie Preferences' })).toBeInTheDocument();
  });

  it('persists full consent and closes banner when Accept All is clicked', () => {
    renderBanner();

    fireEvent.click(screen.getByRole('button', { name: 'Accept All' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const saved = JSON.parse(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) || '{}');
    expect(saved.essential).toBe(true);
    expect(saved.preferences).toBe(true);
    expect(saved.analytics).toBe(true);
  });

  it('persists declined optional cookies when Decline is clicked', () => {
    renderBanner();

    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const saved = JSON.parse(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) || '{}');
    expect(saved.essential).toBe(true);
    expect(saved.preferences).toBe(false);
    expect(saved.analytics).toBe(false);
  });

  it('opens granular preferences modal and saves custom toggles', () => {
    renderBanner();

    fireEvent.click(screen.getByRole('button', { name: 'Cookie Preferences' }));

    const analyticsSwitch = screen.getByRole('switch', { name: 'Usage & Performance Telemetry' });
    expect(analyticsSwitch).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(analyticsSwitch);
    expect(analyticsSwitch).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));

    const saved = JSON.parse(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) || '{}');
    expect(saved.preferences).toBe(true);
    expect(saved.analytics).toBe(true);
  });
});
