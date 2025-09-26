/**
 * Currency formatting and localization utilities
 */

import { CurrencyConfig, DEFAULT_CURRENCY_CONFIG, SUPPORTED_CURRENCIES, SUPPORTED_LANGUAGES } from './constants';

// Re-export commonly used items for backward compatibility
export type { CurrencyConfig } from './constants';
export { DEFAULT_CURRENCY_CONFIG, SUPPORTED_CURRENCIES, SUPPORTED_LANGUAGES } from './constants';

/**
 * Format currency amount using provided currency and language settings
 */
export function formatCurrency(
  amount: number, 
  config: CurrencyConfig = DEFAULT_CURRENCY_CONFIG
): string {
  try {
    // Ensure we have a valid currency code
    const currency = config.currency && config.currency.trim() ? config.currency : 'USD';
    const language = config.language && config.language.trim() ? config.language : 'en';
    
    return new Intl.NumberFormat(language, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (error) {
    // Fallback if language/currency combination is not supported
    console.warn('Currency formatting failed, using fallback:', error);
    const currency = config.currency && config.currency.trim() ? config.currency : 'USD';
    const symbol = SUPPORTED_CURRENCIES.find(c => c.code === currency)?.symbol || '$';
    return `${symbol}${amount.toFixed(2)}`;
  }
}

/**
 * Format number using language settings
 */
export function formatNumber(
  number: number, 
  language: string = 'en',
  options: Intl.NumberFormatOptions = {}
): string {
  try {
    return new Intl.NumberFormat(language, options).format(number);
  } catch (error) {
    console.warn('Number formatting failed, using fallback:', error);
    return number.toLocaleString('en');
  }
}

/**
 * Format date using language settings
 */
export function formatDate(
  date: Date | string, 
  language: string = 'en',
  options: Intl.DateTimeFormatOptions = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  }
): string {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat(language, options).format(dateObj);
  } catch (error) {
    console.warn('Date formatting failed, using fallback:', error);
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('en');
  }
}

/**
 * Format time using language settings
 */
export function formatTime(
  date: Date | string, 
  language: string = 'en',
  options: Intl.DateTimeFormatOptions = { 
    hour: '2-digit', 
    minute: '2-digit' 
  }
): string {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat(language, options).format(dateObj);
  } catch (error) {
    console.warn('Time formatting failed, using fallback:', error);
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleTimeString('en');
  }
}

/**
 * Format percentage using language settings
 */
export function formatPercentage(
  value: number, 
  language: string = 'en',
  decimals: number = 1
): string {
  try {
    return new Intl.NumberFormat(language, {
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value / 100);
  } catch (error) {
    console.warn('Percentage formatting failed, using fallback:', error);
    return `${value.toFixed(decimals)}%`;
  }
}

/**
 * Get currency symbol for a given currency code
 */
/**
 * Get language name for a given language code
 */
export function getLanguageName(languageCode: string): string {
  return SUPPORTED_LANGUAGES.find(l => l.code === languageCode)?.name || 'English';
}

export function getCurrencySymbol(currencyCode: string): string {
  return SUPPORTED_CURRENCIES.find(c => c.code === currencyCode)?.symbol || '$';
}

/**
 * Get country name for a given currency code
 */
export function getCountryForCurrency(currencyCode: string): string {
  return SUPPORTED_CURRENCIES.find(c => c.code === currencyCode)?.country || 'United States';
}

/**
 * Get PPP multiplier from Global PPP Currency Multipliers ONLY
 * Returns 1.0 if no multiplier found (no conversion)
 */
export function getPPPMultiplier(currencyCode: string, globalMultipliers?: Record<string, number>): number {
  
  
  // If global multipliers provided, use them
  if (globalMultipliers && globalMultipliers[currencyCode]) {
    return globalMultipliers[currencyCode];
  }
  
  // Try to get from localStorage
  try {
    const stored = localStorage.getItem('globalPPPMultipliers');
    if (stored) {
      const multipliers = JSON.parse(stored);
      if (multipliers[currencyCode]) {
        return multipliers[currencyCode];
      }
    }
  } catch (error) {
    console.error('Error reading PPP multipliers from localStorage:', error);
  }
  
  return 1.0;
}

/**
 * Get current global PPP multipliers from localStorage
 */
export function getGlobalPPPMultipliers(): Record<string, number> {
  try {
    const stored = localStorage.getItem('globalPPPMultipliers');
    
    if (stored) {
      const multipliers = JSON.parse(stored);
      // Convert string values to numbers
      const numericMultipliers: Record<string, number> = {};
      Object.entries(multipliers).forEach(([currency, multiplier]) => {
        numericMultipliers[currency] = typeof multiplier === 'string' ? parseFloat(multiplier as string) : multiplier as number;
      });
      return numericMultipliers;
    }
  } catch (error) {
    console.error('Error reading global PPP multipliers from localStorage:', error);
  }
  return {};
}

/**
 * Calculate PPP-adjusted price (converts from INR base to target currency)
 * Uses MULTIPLICATION with PPP multipliers (not division!)
 */
export function calculatePPPPrice(basePrice: number, currencyCode: string, globalMultipliers?: Record<string, number>): number {
  
  
  if (currencyCode === 'INR') {
    
    return basePrice; // No conversion needed for INR
  }
  
  const pppMultiplier = getPPPMultiplier(currencyCode, globalMultipliers);
  const result = Math.round((basePrice * pppMultiplier) * 100) / 100;
  
  return result; // Round to 2 decimal places
}

/**
 * Format PPP-adjusted currency amount (from INR base)
 */
export function formatPPPCurrency(
  baseAmount: number, 
  config: CurrencyConfig = DEFAULT_CURRENCY_CONFIG,
  showSavings: boolean = false
): string {
  const globalMultipliers = getGlobalPPPMultipliers();
  const adjustedAmount = calculatePPPPrice(baseAmount, config.currency, globalMultipliers);
  const formattedPrice = formatCurrency(adjustedAmount, config);
  
  if (showSavings && config.currency !== 'INR') {
    const savings = Math.round(((baseAmount - adjustedAmount) / baseAmount) * 100);
    if (savings > 0) {
      return `${formattedPrice} (${savings}% off)`;
    }
  }
  
  return formattedPrice;
}