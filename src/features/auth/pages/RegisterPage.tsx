import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getApiErrorMessage } from '../../../shared/api/httpClient';
import { Spinner } from '../../../shared/components/ui/Loaders';
import { useToast } from '../../../shared/context/ToastContext';
import { useDocumentTitle } from '../../../shared/hooks/useDocumentTitle';
import { cn } from '../../../shared/utils/formatters';
import { isValidEmail } from '../../../shared/utils/validation';
import { AuthLayout } from '../components/AuthLayout';
import { GoogleAuthSection } from '../components/GoogleAuthButton';
import { PasswordField } from '../components/PasswordField';
import { useAuth } from '../context/AuthContext';
import { getRedirectPath } from '../utils/authSession';

const INPUT_CLASS =
  'h-11 w-full rounded-lg px-3.5 text-sm bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors';

export function RegisterPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('common.register'));

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectTarget = getRedirectPath(location.state);
  const canSubmit =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= 8 &&
    confirmPassword.length >= 8;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (!firstName.trim() || !lastName.trim()) {
      setErrorMsg(t('auth.nameRequired'));
      return;
    }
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
    if (password !== confirmPassword) {
      setErrorMsg(t('auth.passwordMismatch'));
      return;
    }

    setSubmitting(true);
    try {
      await register({
        email: email.trim(),
        password,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        ...(organization.trim() ? { organization: organization.trim() } : {}),
      });
      showToast(t('auth.registerSuccess'), 'success');
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, t('common.apiOfflineTitle')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title={t('auth.registerTitle')}
      belowCard={
        <div className="text-center space-y-2 text-xs text-[var(--text-secondary)]">
          <p>
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="font-semibold text-[var(--accent-primary)] hover:underline">
              {t('auth.goToLogin')}
            </Link>
          </p>
          <Link
            to="/dashboard"
            className="inline-block text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            {t('auth.continueGuest')}
          </Link>
        </div>
      }
    >
      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg px-3.5 py-2.5 text-xs font-medium bg-[var(--accent-negative-soft)] text-[var(--accent-negative)] border border-[var(--accent-negative)]/30"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="register-first-name"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              {t('auth.firstNameLabel')}
            </label>
            <input
              id="register-first-name"
              type="text"
              required
              autoComplete="given-name"
              maxLength={80}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder={t('auth.firstNamePlaceholder')}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-last-name"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              {t('auth.lastNameLabel')}
            </label>
            <input
              id="register-last-name"
              type="text"
              required
              autoComplete="family-name"
              maxLength={80}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder={t('auth.lastNamePlaceholder')}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-organization"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            {t('auth.organizationLabel')}
          </label>
          <input
            id="register-organization"
            type="text"
            autoComplete="organization"
            maxLength={100}
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder={t('auth.organizationPlaceholder')}
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            {t('auth.emailLabel')}
          </label>
          <input
            id="register-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('auth.emailPlaceholder')}
            className={INPUT_CLASS}
          />
        </div>

        <PasswordField
          id="register-password"
          label={t('auth.passwordLabel')}
          value={password}
          onChange={setPassword}
          placeholder={t('auth.passwordPlaceholder')}
          autoComplete="new-password"
          minLength={8}
          hint={t('auth.passwordHint')}
        />

        <PasswordField
          id="register-confirm-password"
          label={t('auth.confirmPasswordLabel')}
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder={t('auth.passwordPlaceholder')}
          autoComplete="new-password"
          minLength={8}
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
          <span>{submitting ? t('common.loading') : t('auth.submitRegister')}</span>
        </button>
      </form>

      <GoogleAuthSection mode="signup" />
    </AuthLayout>
  );
}
