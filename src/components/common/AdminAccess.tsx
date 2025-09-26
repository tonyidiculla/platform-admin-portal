import React from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface PlatformAdminAccessProps {
  children: React.ReactNode;
}

/**
 * Simple wrapper that gives platform admins full access to any content
 * while preserving existing access controls for other users
 */
export const PlatformAdminAccess: React.FC<PlatformAdminAccessProps> = ({ children }) => {
  const { privilegeLevel, loading, isAuthenticated, session, profile, role } = useAuth();

  console.log('🔐 PlatformAdminAccess DEBUG:', { 
    privilegeLevel, 
    loading, 
    isAuthenticated,
    currentPath: window.location.pathname,
    userId: session?.user?.id,
    rawPrivilegeLevel: privilegeLevel
  });

  // Additional detailed logging
  console.log('🔐 Auth State Details:', {
    userSession: session,
    userProfile: profile,
    roleInfo: role
  });

  // Wait for authentication to complete loading
  if (loading) {
    console.log('🔐 PlatformAdminAccess: Still loading auth state');
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Platform admin has FULL ACCESS - no other checks needed
  if (privilegeLevel === 'platform_admin') {
    console.log('🔐 Platform admin access granted for:', window.location.pathname);
    return <>{children}</>;
  }

  // For all other users, just render normally (existing access controls apply)
  console.log('🔐 Normal user access for:', window.location.pathname);
  return <>{children}</>;
};

export default PlatformAdminAccess;