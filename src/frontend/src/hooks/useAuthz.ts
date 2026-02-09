import { useInternetIdentity } from './useInternetIdentity';
import { useGetCallerUserProfile } from './useCurrentUserProfile';
import { AppRole } from '../backend';

export function useAuthz() {
  const { identity } = useInternetIdentity();
  const { userProfile, isLoading, error } = useGetCallerUserProfile();

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();
  
  const appRole = userProfile?.appRole as AppRole | undefined;
  
  const assignedWards = userProfile?.assignedWards || [];

  return {
    isAuthenticated,
    backendUserRole: userProfile ? 'user' : 'guest',
    appRole,
    assignedWards,
    isLoading,
    error,
  };
}
