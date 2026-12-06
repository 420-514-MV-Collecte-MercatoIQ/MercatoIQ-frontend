import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/httpClient';
import { Spinner } from '../../../shared/components/ui/Loaders';
import { useToast } from '../../../shared/context/ToastContext';
import { useDocumentTitle } from '../../../shared/hooks/useDocumentTitle';
import { getMainSiteUrl } from '../../../shared/utils/adminDomain';
import { cn } from '../../../shared/utils/formatters';
import { isValidEmail } from '../../../shared/utils/validation';
import { AuthLayout } from '../components/AuthLayout';
import { AdminCardWaveDecor, AdminPortalBackdrop } from '../components/AdminPortalBackdrop';
import { PasswordField } from '../components/PasswordField';
import { useAuth } from '../context/AuthContext';

export function AdminLoginPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('auth.adminLoginTitle'));

  const { user, isAuthenticated, isAdmin, login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const canSubmit = email.trim().length > 0 && password.length >= 8;
  const mainSiteUrl = getMainSiteUrl();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (!isValidEmail(email)) {
      setErrorMsg(t('auth.invalidEmail'));
      return;
    }
    if (password.length < 8) {
      setErrorMsg(t('auth.passwordTooShort'));
      return;
    }
    if (password.length > 72) {
      setErrorMsg(t('auth.passwordTooLong'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      if (res.user.role !== 'admin') {
        logout();
        setErrorMsg(t('auth.adminRoleRequired'));
        return;
      }
      showToast(t('auth.adminLoginSuccess'), 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, t('common.apiOfflineTitle')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      hideHeaderLogo
      background={<AdminPortalBackdrop />}
      cardDecor={<AdminCardWaveDecor />}
      cardClassName="pb-16 sm:pb-20 border border-[var(--border-strong)] shadow-2xl"
      cardHeader={
        <div className="flex flex-col items-center text-center pt-1 pb-2 space-y-3">
          <div className="inline-flex items-center gap-2.5">
            <svg
              viewBox="0 0 32 32"
              className="h-9 w-9 text-[var(--text-primary)] shrink-0"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M4 8.5Q16 3.5 28 8.5L26.4 10.6Q16 6.4 5.6 10.6Z" />
              <path d="M5.5 13H10.2L16 20.2L21.8 13H26.5L23.4 27.5H20.1L21.8 18.6L16 25.4L10.2 18.6L11.9 27.5H8.6Z" />
            </svg>
            <span className="font-bold text-2xl tracking-tight text-[var(--text-primary)]">
              Mercato<span className="text-[var(--accent-primary)]">IQ</span>
            </span>
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-bold tracking-[0.14em] uppercase text-[var(--text-primary)]">
              {t('auth.adminPortalHeading')}
            </h1>
            <p className="text-xs text-[var(--text-muted)]">{t('auth.adminPortalSubtitle')}</p>
          </div>
        </div>
      }
      belowCard={
        <div className="text-center space-y-2 text-xs">
          <a
            href={mainSiteUrl}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium bg-[var(--bg-surface)]/85 backdrop-blur-sm border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t('auth.backToMainSite')}</span>
          </a>
        </div>
      }
    >
      {isAuthenticated && user && !isAdmin && (
        <div
          role="alert"
          className="rounded-lg px-3.5 py-2.5 text-xs font-medium bg-[var(--accent-negative-soft)] text-[var(--accent-negative)] border border-[var(--accent-negative)]/30 space-y-2"
        >
          <p>{t('auth.adminRoleRequired')}</p>
          <button
            type="button"
            onClick={logout}
            className="underline font-semibold cursor-pointer"
          >
            {t('auth.switchAdminAccount')}
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg px-3.5 py-2.5 text-xs font-medium bg-[var(--accent-negative-soft)] text-[var(--accent-negative)] border border-[var(--accent-negative)]/30"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="admin-login-email"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            {t('auth.emailLabel')}
          </label>
          <input
            id="admin-login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@mercatoiq.me"
            className="h-11 w-full rounded-lg px-3.5 text-sm bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
          />
        </div>

        <PasswordField
          id="admin-login-password"
          label={t('auth.passwordLabel')}
          value={password}
          onChange={setPassword}
          placeholder={t('auth.passwordPlaceholder')}
          autoComplete="current-password"
        />

        <button
          type="submit"
          disabled={submitting}
          className={cn(
            'h-11 w-full rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2',
            canSubmit
              ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] hover:opacity-90'
              : 'bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)]',
          )}
        >
          {submitting && <Spinner size="sm" />}
          <span>{submitting ? t('common.loading') : t('auth.submitLogin')}</span>
        </button>
      </form>
    </AuthLayout>
  );
}
