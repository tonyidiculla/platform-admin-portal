import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface HMSModule {
  id: string;
  module_name: string;
  module_display_name: string;
  module_description: string;
  base_price: number;
  payment_frequency: string;
  solution_type: string;
  sort_order: number;
  is_active: boolean;
  updated_at: string;
}

// Package functionality removed

interface UseHospitalModulesState {
  modules: HMSModule[];
  loading: boolean;
  error: string | null;
}

export const useHospitalModules = () => {
  const [state, setState] = useState<UseHospitalModulesState>({
    modules: [],
    loading: true,
    error: null
  });
  const { toast } = useToast();

  const fetchHMSData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      console.log('🏥 Fetching HMS modules data via RPC...');

      // Use RPC call to fetch HMS modules data
      const { data: hmsData, error } = await supabase
        .rpc('get_modules_data');

      if (error) {
        console.error('❌ HMS modules RPC error:', error);
        throw error;
      }

      console.log('✅ HMS modules data fetched via RPC:', {
        total: hmsData?.length || 0,
        data: hmsData
      });

      const modules = hmsData || [];

      setState({
        modules,
        loading: false,
        error: null
      });

      console.log('🎯 HMS data processed:', {
        modules: modules.length
      });

    } catch (error: any) {
      console.error('❌ HMS data fetch failed:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: error.message || 'Failed to fetch HMS modules'
      }));

      toast({
        title: "Error",
        description: "Failed to load HMS modules data",
        variant: "destructive",
      });
    }
  }, [toast]);

  useEffect(() => {
    fetchHMSData();
  }, [fetchHMSData]);

  const refetch = useCallback(() => {
    fetchHMSData();
  }, [fetchHMSData]);

  return {
    ...state,
    refetch
  };
};