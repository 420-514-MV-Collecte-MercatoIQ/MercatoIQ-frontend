import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import i18n from '../../../i18n';
import { ContactInfoPanel } from '../components/ContactInfoPanel';

const mockUseAuth = vi.fn();

vi.mock('../../auth/context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('ContactInfoPanel Swagger visibility', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('hides the Swagger API docs link from guests and regular users', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isAdmin: false, user: null });
    const { rerender } = render(<ContactInfoPanel />);
    expect(screen.queryByText(i18n.t('contact.apiDocsLink'))).not.toBeInTheDocument();

    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isAdmin: false,
      user: { id: 'u1', email: 'u@mercatoiq.me', role: 'user' },
    });
    rerender(<ContactInfoPanel />);
    expect(screen.queryByText(i18n.t('contact.apiDocsLink'))).not.toBeInTheDocument();
  });

  it('shows the Swagger API docs link to authenticated admins', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isAdmin: true,
      user: { id: 'a1', email: 'admin@mercatoiq.me', role: 'admin' },
    });
    render(<ContactInfoPanel />);
    expect(screen.getByText(i18n.t('contact.apiDocsLink'))).toBeInTheDocument();
  });
});
