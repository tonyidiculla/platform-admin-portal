import { Navigate } from 'react-router-dom';
import { useAuth } from '@/shared/contexts/AuthContext';
import { Loader2, PawPrint } from 'lucide-react';

export default function RootRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <PawPrint className="h-12 w-12 text-primary mb-4" />
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Platform Admin Portal</h1>
        <p className="text-gray-600 mb-4">Pet Management Platform</p>
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-gray-500 mt-2">Loading authentication...</p>
      </div>
    );
  }

  if (!user) {
    console.log('🔄 Root redirect: No user, going to auth page');
    return <Navigate to="/auth" replace />;
  }

  console.log('🔄 Root redirect: Authenticated user, going to dashboard');
  return <Navigate to="/dashboard" replace />;
}