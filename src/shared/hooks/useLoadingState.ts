import { useState, useCallback } from 'react';

interface UseLoadingStateReturn {
  loading: boolean;
  error: string | null;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  withLoading: <T>(asyncFn: () => Promise<T>) => Promise<T | null>;
  clearError: () => void;
}

/**
 * Custom hook for managing loading and error states consistently across components
 * Eliminates redundant loading state patterns found in 50+ components
 */
export const useLoadingState = (initialLoading = false): UseLoadingStateReturn => {
  const [loading, setLoading] = useState(initialLoading);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Wrapper function that automatically handles loading states for async operations
   * @param asyncFn - The async function to execute
   * @returns The result of the async function or null if error occurred
   */
  const withLoading = useCallback(async <T>(asyncFn: () => Promise<T>): Promise<T | null> => {
    try {
      setLoading(true);
      setError(null);
      const result = await asyncFn();
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      console.error('Loading state error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    setLoading,
    setError,
    withLoading,
    clearError
  };
};

export default useLoadingState;