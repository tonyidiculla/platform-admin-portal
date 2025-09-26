/**
 * Application constants and default configurations
 */

export interface CurrencyConfig {
  currency: string;
  language: string;
}

export const DEFAULT_CURRENCY_CONFIG: CurrencyConfig = {
  currency: 'USD',
  language: 'en'
};

// These constants are now deprecated. Use useCurrencies() and useLanguages() hooks instead.
// They fetch data from global_location_currency_master_l01 table.
export const SUPPORTED_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$', marketMarkup: 15, country: 'United States' },
  { code: 'EUR', name: 'Euro', symbol: '€', marketMarkup: 20, country: 'European Union' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', marketMarkup: 10, country: 'United Arab Emirates' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', marketMarkup: 0, country: 'India' },
  { code: 'LKR', name: 'Sri Lankan Rupee', symbol: '₨', marketMarkup: -5, country: 'Sri Lanka' }
];

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'hi', name: 'Hindi' },
  { code: 'th', name: 'Thai' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'ms', name: 'Malay' },
  { code: 'tl', name: 'Filipino' },
  { code: 'id', name: 'Indonesian' }
];