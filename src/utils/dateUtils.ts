import { format } from 'date-fns';

/**
 * Safely formats a date value, handling invalid dates gracefully
 * @param dateValue - The date value to format (string, Date, or null/undefined)
 * @param formatString - The format string for date-fns
 * @param fallback - Fallback text to display if date is invalid
 * @returns Formatted date string or fallback text
 */
export const safeFormatDate = (
  dateValue: string | Date | null | undefined,
  formatString: string = 'dd/MM/yyyy HH:mm',
  fallback: string = 'Invalid date'
): string => {
  if (!dateValue) {
    return 'Not available';
  }

  try {
    const date = new Date(dateValue);
    
    // Check if the date is valid
    if (isNaN(date.getTime())) {
      console.warn('Invalid date value:', dateValue);
      return fallback;
    }
    
    return format(date, formatString);
  } catch (error) {
    console.error('Error formatting date:', error, 'Date value:', dateValue);
    return fallback;
  }
};

/**
 * Checks if a date value is valid
 * @param dateValue - The date value to check
 * @returns Boolean indicating if the date is valid
 */
export const isValidDate = (dateValue: string | Date | null | undefined): boolean => {
  if (!dateValue) return false;
  
  try {
    const date = new Date(dateValue);
    return !isNaN(date.getTime());
  } catch {
    return false;
  }
};