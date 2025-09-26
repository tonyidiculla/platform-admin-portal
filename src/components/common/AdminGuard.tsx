import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, AlertTriangle, LogIn } from 'lucide-react';

interface PlatformAdminGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requirePlatformAdmin?: boolean;
}

/**
 * Guard component that ensures platform admin access to all content
 * Used to wrap sensitive components that should only be accessible to platform admins
 */
export const PlatformAdminGuard: React.FC<PlatformAdminGuardProps> = ({
  children,
  fallback,
  requirePlatformAdmin = false
}) => {
  const { privilegeLevel, loading, isAuthenticated } = useAuth();

  // Show loading state
  if (loading) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  // Platform admin has FULL ACCESS to everything - check this FIRST
  if (privilegeLevel === 'platform_admin') {
    console.log('🔐 PlatformAdminGuard: FULL ACCESS granted to platform admin');
    return <>{children}</>;
  }

  // Check authentication for non-platform admin users
  if (!isAuthenticated) {
    return fallback || (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Please Log In
          </CardTitle>
          <CardDescription>
            You need to be logged in to access HMS pages.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={() => window.location.href = '/auth'} 
            className="w-full"
          >
            <LogIn className="h-4 w-4 mr-2" />
            Go to Login
          </Button>
        </CardContent>
      </Card>
    );
  }

  // If platform admin is required and user is not platform admin
  if (requirePlatformAdmin) {
    return fallback || (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Shield className="h-5 w-5" />
            Platform Admin Required
          </CardTitle>
          <CardDescription>
            This content requires platform administrator privileges.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  // For non-platform admin users, still show content (access controlled by RLS)
  return <>{children}</>;
};

export default PlatformAdminGuard;