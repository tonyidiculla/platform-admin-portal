import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/shared/contexts/AuthContext';
import { Loader2, PawPrint, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AuthSuccess() {
  const { user, userPlatformId, userRole, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleAuthSuccess = async () => {
      // Wait for auth context to load
      if (loading) return;

      // If no authenticated user, redirect to auth
      if (!user) {
        console.log('❌ No authenticated user found, redirecting to auth');
        navigate('/auth', { replace: true });
        return;
      }

      // Check if user came from authentication flow
      const fromAuth = location.state?.fromAuth;
      
      if (!fromAuth) {
        // User accessed this page directly (e.g., via home button or direct URL)
        // Redirect immediately to dashboard without showing success message
        console.log('🔄 User accessing auth success directly, redirecting to dashboard');
        navigate('/dashboard', { replace: true });
        return;
      }

      // Verify platform_id exists (critical for multi-tenant architecture)
      if (!userPlatformId) {
        console.warn('⚠️ User authenticated but missing platform_id');
      }

      console.log('✅ Authentication successful from auth flow:', {
        email: user.email,
        role: userRole,
        platformId: userPlatformId
      });

      // Brief delay to show success state, then redirect to dashboard
      const timer = setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 2000);

      return () => clearTimeout(timer);
    };

    handleAuthSuccess();
  }, [user, userPlatformId, userRole, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <PawPrint className="h-12 w-12 text-primary mx-auto mb-4" />
            <CardTitle>Platform Admin Portal</CardTitle>
          </CardHeader>
          <CardContent>
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Verifying authentication...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <PawPrint className="h-12 w-12 text-primary mx-auto mb-4" />
          <CardTitle>Authentication Successful</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
          
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-gray-800">
              Welcome to Platform Admin Portal
            </h3>
            <p className="text-gray-600">
              Pet Management Platform Administration
            </p>
          </div>

          {user && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <p className="text-sm">
                <span className="font-medium">Email:</span> {user.email}
              </p>
              <p className="text-sm">
                <span className="font-medium">Role:</span> {userRole || 'platform_admin'}
              </p>
              {userPlatformId && (
                <p className="text-sm">
                  <span className="font-medium">Platform ID:</span> {userPlatformId}
                </p>
              )}
            </div>
          )}

          <div className="flex items-center justify-center space-x-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <p className="text-sm text-gray-500">Redirecting to dashboard...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}