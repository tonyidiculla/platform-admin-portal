import { useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { useLoadingState } from './useLoadingState';

interface UseAsyncOperationOptions {
  successMessage?: string;
  errorMessage?: string;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
}

/**
 * Advanced hook for async operations with automatic loading, error handling, and toast notifications
 * Perfect for CRUD operations, API calls, and form submissions
 */
export const useAsyncOperation = (options: UseAsyncOperationOptions = {}) => {
  const { toast } = useToast();
  const { loading, error, withLoading, clearError } = useLoadingState();

  const {
    successMessage = 'Operation completed successfully',
    errorMessage = 'Operation failed',
    showSuccessToast = true,
    showErrorToast = true
  } = options;

  const execute = useCallback(async <T>(
    asyncFn: () => Promise<T>,
    customOptions?: Partial<UseAsyncOperationOptions>
  ): Promise<T | null> => {
    const result = await withLoading(asyncFn);
    
    if (result !== null && (customOptions?.showSuccessToast ?? showSuccessToast)) {
      toast({
        title: 'Success',
        description: customOptions?.successMessage ?? successMessage,
      });
    }
    
    if (result === null && (customOptions?.showErrorToast ?? showErrorToast)) {
      toast({
        title: 'Error',
        description: customOptions?.errorMessage ?? errorMessage,
        variant: 'destructive',
      });
    }
    
    return result;
  }, [withLoading, toast, successMessage, errorMessage, showSuccessToast, showErrorToast]);

  return {
    loading,
    error,
    execute,
    clearError
  };
};

export default useAsyncOperation;