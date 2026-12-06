import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import i18n from '../../../i18n';
import { ThemeProvider } from '../../../shared/context/ThemeContext';
import { ToastProvider } from '../../../shared/context/ToastContext';
import { getMainSiteUrl, isAdminSubdomain } from '../../../shared/utils/adminDomain';
import { AdminLoginPage } from '../pages/AdminLoginPage';

const mockLogin = vi.fn();
const mockLogout = vi.fn();
const mockUseAuth = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderAdminLogin() {
  return render(
    <MemoryRouter initialEntries={['/admin/login']}>
      <ThemeProvider>
        <ToastProvider>
          <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<div>Admin Console Destination</div>} />
          </Routes>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
}

describe('AdminLoginPage & adminDomain helpers', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    mockLogin.mockReset();
    mockLogout.mockReset();
    mockUseAuth.mockReturnValue({
      user: null,
      isAuthenticated: false,
      isAdmin: false,
      login: mockLogin,
      logout: mockLogout,
    });
  });

  it('detects admin.* subdomains and derives main site URL', () => {
    expect(isAdminSubdomain('admin.mercatoiq.me')).toBe(true);
    expect(isAdminSubdomain('ADMIN.localhost')).toBe(true);
    expect(isAdminSubdomain('mercatoiq.me')).toBe(false);
    expect(getMainSiteUrl('https://admin.mercatoiq.me', 'admin.mercatoiq.me')).toBe(
      'https://mercatoiq.me',
    );
  });

  it('rejects non-admin accounts and signs them back out', async () => {
    mockLogin.mockResolvedValue({
      access_token: 'tok',
      user: { id: 'u1', email: 'user@mercatoiq.me', role: 'user' },
    });

    renderAdminLogin();
    fireEvent.change(screen.getByLabelText(i18n.t('auth.emailLabel')), {
      target: { value: 'user@mercatoiq.me' },
    });
    fireEvent.change(screen.getByLabelText(i18n.t('auth.passwordLabel')), {
      target: { value: 'StrongPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.submitAdminLogin') }));

    expect(await screen.findByText(i18n.t('auth.adminRoleRequired'))).toBeInTheDocument();
    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Admin Console Destination')).not.toBeInTheDocument();
  });

  it('allows admin accounts and navigates to /admin', async () => {
    mockLogin.mockResolvedValue({
      access_token: 'tok',
      user: { id: 'a1', email: 'admin@mercatoiq.me', role: 'admin' },
    });

    renderAdminLogin();
    fireEvent.change(screen.getByLabelText(i18n.t('auth.emailLabel')), {
      target: { value: 'admin@mercatoiq.me' },
    });
    fireEvent.change(screen.getByLabelText(i18n.t('auth.passwordLabel')), {
      target: { value: 'AdminPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.submitAdminLogin') }));

    await waitFor(() => {
      expect(screen.getByText('Admin Console Destination')).toBeInTheDocument();
    });
    expect(mockLogout).not.toHaveBeenCalled();
  });
});
