import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useLocationCurrency = () => {
  return useQuery({
    queryKey: ['location-currency'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('global_location_currency_master_l01')
        .select('*')
        .eq('is_active', true)
        .order('sort_order');

      if (error) throw error;
      return data || [];
    },
  });
};

export const useCurrencies = () => {
  const { data: locationData, ...queryProps } = useLocationCurrency();
  
  const currencies = locationData?.map((item: any) => ({
    code: item.currency_code,
    name: item.currency_name,
    symbol: item.currency_symbol,
    marketMarkup: item.market_markup || 0,
    country: item.country_name
  })) || [];

  return {
    data: currencies,
    ...queryProps
  };
};

export const useLanguages = () => {
  const { data: locationData, ...queryProps } = useLocationCurrency();
  
  // Get unique languages from the location data
  const languageMap = new Map();
  locationData?.forEach((item: any) => {
    if (!languageMap.has(item.language_code)) {
      languageMap.set(item.language_code, {
        code: item.language_code,
        name: item.language_name
      });
    }
  });

  const languages = Array.from(languageMap.values());

  return {
    data: languages,
    ...queryProps
  };
};