import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';

interface ModuleData {
  id: string;
  module_name: string;
  module_display_name: string;
  module_description: string;
  module_base_price: number;
  payment_frequency: string;
  solution_type: string;
  sort_order: number;
  is_active: boolean;
  updated_at: string;
}

// Package functionality removed

interface UseModulesDataState {
  modulesData: ModuleData[];
  loading: boolean;
  error: string | null;
}

/**
 * Unified hook for fetching modules data using RPC functions
 */
export function useModulesData(
  entityType: 'hospital' | 'store' | 'estore' | 'physical_store' | 'device' | 'app' = 'hospital',
  currency: string = 'USD',
  billingCycle: 'monthly' | 'annual' = 'annual',
  vetCount: number = 1
) {
  const [state, setState] = useState<UseModulesDataState>({
    modulesData: [],
    loading: true,
    error: null
  });

  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      console.log('🔍 UNIFIED MODULES DATA - Fetching:', { 
        entityType, 
        currency, 
        billingCycle,
        vetCount,
        timestamp: new Date().toISOString()
      });

      // Fetch actual data from the database using the RPC function
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_modules_data');

      if (rpcError) {
        console.error('❌ UNIFIED MODULES DATA - RPC Error:', rpcError);
        throw rpcError;
      }

      let moduleData: ModuleData[] = rpcData || [];
      
      // Filter modules based on entity type and solution type
      moduleData = moduleData.filter(module => {
        if (!module.solution_type) return false;
        
        const solutionTypes = module.solution_type.split(',').map((type: string) => type.trim());
        
        console.log('🔍 Module filter check:', {
          module: module.module_name,
          solutionTypes,
          entityType,
          shouldInclude: (() => {
            switch (entityType) {
              case 'hospital':
                return solutionTypes.includes('hms');
              case 'store':
              case 'physical_store':
                return solutionTypes.includes('pstores');
              case 'estore':
                return solutionTypes.includes('estore');
              case 'device':
                return solutionTypes.includes('device');
              case 'app':
                return solutionTypes.includes('app');
              default:
                return true;
            }
          })()
        });
        
        switch (entityType) {
          case 'hospital':
            return solutionTypes.includes('hms');
          case 'store':
          case 'physical_store':
            return solutionTypes.includes('pstores');
          case 'estore':
            return solutionTypes.includes('estore');
          case 'device':
            return solutionTypes.includes('device');
          case 'app':
            return solutionTypes.includes('app');
          default:
            return true;
        }
      });

      console.log('📊 UNIFIED MODULES DATA - Filtered data:', {
        entityType,
        totalModules: moduleData.length,
        modules: moduleData.map(m => ({ name: m.module_name, price: m.module_base_price, type: m.solution_type }))
      });

      setState({
        modulesData: moduleData,
        loading: false,
        error: null
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch modules data';
      console.error('❌ UNIFIED MODULES DATA - Error:', errorMessage);
      
      toast({
        title: "Error",
        description: "Failed to load modules data",
        variant: "destructive",
      });

      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage
      }));
    }
  }, [entityType, currency, billingCycle, vetCount, toast]);

  // Fetch on mount and when dependencies change
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    // State
    ...state,
    // Control
    refetch: fetchData
  };
}

/**
 * Hook for refreshing pricing data via edge function
 * Replaces: usePricingRefresh from useSimplifiedPricing
 */
export function usePricingRefresh() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshPricing = useCallback(async (
    entityType?: 'hospital' | 'store',
    currency?: string
  ) => {
    setLoading(true);
    setError(null);

    try {
      console.log('🔄 PRICING REFRESH - Starting:', { entityType, currency });

      const { data, error } = await supabase.functions.invoke('calculate-package-pricing', {
        body: {
          refresh_all: true,
          entity_type: entityType,
          currency: currency
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      console.log('✅ PRICING REFRESH - Completed:', data);
      return data;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh pricing';
      console.error('❌ PRICING REFRESH - Error:', errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    refreshPricing,
    loading,
    error
  };
}