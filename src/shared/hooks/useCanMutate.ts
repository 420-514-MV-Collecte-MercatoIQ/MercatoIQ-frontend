import { useAuth } from '../../features/auth/context/AuthContext';
import { useDemoMode } from '../context/DemoModeContext';

// Create/Edit/Delete allowed when logged in (Live API) or in Demo Mode
export function useCanMutate() {
  const { isAuthenticated } = useAuth();
  const { isDemoMode } = useDemoMode();
  return { canMutate: isDemoMode || isAuthenticated, isDemoMode };
}
