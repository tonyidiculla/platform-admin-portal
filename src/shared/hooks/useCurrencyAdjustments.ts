import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';

export interface AdjustmentState {
  // Merged adjustments for PPP and market markup, plus subscription discount
  ppp: Record<string, string>;
  market: Record<string, string>;
  subscription_discount: Record<string, string>;
}

export const useCurrencyAdjustments = () => {
  const [adjustments, setAdjustments] = useState<AdjustmentState>({
    ppp: {},
    market: {},
    subscription_discount: {}
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const loadAdjustments = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('global_location_currency_master_l01')
        .select('*')
        .eq('is_active', true);

      if (error) {
        console.error('Error loading currency adjustments:', error);
        toast({
          title: "Error",
          description: "Failed to load currency adjustments",
          variant: "destructive",
        });
        return;
      }

      

      // Transform the data into the expected format - merged adjustments
      const newAdjustments: AdjustmentState = {
        ppp: {},
        market: {},
        subscription_discount: {}
      };

      data?.forEach(currency => {
        const code = currency.currency_code;
        // Use the merged columns for PPP and market markup
        newAdjustments.ppp[code] = currency.ppp_multiplier?.toString() || '1.0';
        newAdjustments.market[code] = currency.market_markup?.toString() || '0.0';
        newAdjustments.subscription_discount[code] = '0.0'; // Default subscription discount
      });

      setAdjustments(newAdjustments);
    } catch (error) {
      console.error('Error loading currency adjustments:', error);
      toast({
        title: "Error",
        description: "Failed to load currency adjustments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const saveAdjustments = useCallback(async (): Promise<boolean> => {
    try {
      setSaving(true);

      // Get all currencies to update
      const { data: currencies, error: fetchError } = await supabase
        .from('global_location_currency_master_l01')
        .select('currency_code')
        .eq('is_active', true);

      if (fetchError) {
        console.error('Error fetching currencies:', fetchError);
        toast({
          title: "Error",
          description: "Failed to fetch currencies",
          variant: "destructive",
        });
        return false;
      }

      // Prepare updates for each currency
      const updates = currencies?.map(currency => {
        const code = currency.currency_code;
        return {
          currency_code: code,
          ppp_multiplier: adjustments.ppp[code] ? parseFloat(adjustments.ppp[code]) : 1.0,
          market_markup: adjustments.market[code] ? parseFloat(adjustments.market[code]) : 0.0,
          updated_at: new Date().toISOString()
        };
      }) || [];

      console.log('💾 Values being saved to database:', updates);

      // Update each currency individually to avoid conflicts
      for (const update of updates) {
        const { error } = await supabase
          .from('global_location_currency_master_l01')
          .update({
            ppp_multiplier: update.ppp_multiplier,
            market_markup: update.market_markup,
            updated_at: update.updated_at
          })
          .eq('currency_code', update.currency_code);

        if (error) {
          console.error(`Error updating currency ${update.currency_code}:`, error);
          toast({
            title: "Error",
            description: `Failed to save adjustments for ${update.currency_code}`,
            variant: "destructive",
          });
          return false;
        }
      }

      toast({
        title: "Success",
        description: "Currency adjustments saved successfully",
      });
      return true;
    } catch (error) {
      console.error('Error saving currency adjustments:', error);
      toast({
        title: "Error",
        description: "Failed to save currency adjustments",
        variant: "destructive",
      });
      return false;
    } finally {
      setSaving(false);
    }
  }, [adjustments, toast]);

  const updateAdjustment = useCallback((field: 'ppp' | 'market' | 'subscription_discount', currency: string, value: string) => {
    setAdjustments(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        [currency]: value
      }
    }));
  }, []);

  useEffect(() => {
    loadAdjustments();
  }, [loadAdjustments]);

  return {
    adjustments,
    loading,
    saving,
    updateAdjustment,
    saveAdjustments,
    refetch: loadAdjustments
  };
};