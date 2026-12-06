import { useAuth } from '../../features/auth/context/AuthContext';
import { useDemoMode } from '../context/DemoModeContext';
import { isAdminSubdomain } from '../utils/adminDomain';

function isAdminMutationHost(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname.toLowerCase();
  return isAdminSubdomain(host) || host === 'localhost' || host === '127.0.0.1';
}

/**
 * Create/Edit/Delete controls are restricted to authenticated admins logged in
 * on the Admin Portal (`admin.mercatoiq.me`, or localhost in dev), or offline Demo Mode.
 * Public site visitors and regular users are read-only (consult only).
 */
export function useCanMutate() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { isDemoMode } = useDemoMode();
  const canMutate = isDemoMode || (isAuthenticated && isAdmin && isAdminMutationHost());
  return { canMutate, isDemoMode };
}
