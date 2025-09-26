import { z } from 'zod';
import { FormFactoryConfig } from '../FormFactory';

// Define form validation schema
export const taxConfigValidationSchema = z.object({
  country: z.string().min(1, 'Country is required'),
  countryCode: z.string().min(2, 'Country code must be at least 2 characters').max(3, 'Country code cannot exceed 3 characters'),
  currency: z.string().min(3, 'Currency code must be 3 characters').max(3, 'Currency code must be 3 characters'),
  taxSystem: z.enum(['vat', 'gst', 'sales_tax', 'multiple']),
  defaultTaxRate: z.number().min(0, 'Tax rate cannot be negative').max(100, 'Tax rate cannot exceed 100%'),
  taxNumber: z.string().optional()
});

// Tax system options
const taxSystemOptions = [
  { value: 'vat', label: 'VAT (Value Added Tax)' },
  { value: 'gst', label: 'GST (Goods and Services Tax)' },
  { value: 'sales_tax', label: 'Sales Tax' },
  { value: 'multiple', label: 'Multiple Tax System' }
];

// Country preset options
const countryPresetOptions = [
  { value: 'US', label: 'United States (USD, Sales Tax 8.5%)' },
  { value: 'GB', label: 'United Kingdom (GBP, VAT 20%)' },
  { value: 'CA', label: 'Canada (CAD, GST 13%)' },
  { value: 'AU', label: 'Australia (AUD, GST 10%)' },
  { value: 'DE', label: 'Germany (EUR, VAT 19%)' },
  { value: 'FR', label: 'France (EUR, VAT 20%)' },
  { value: 'NL', label: 'Netherlands (EUR, VAT 21%)' },
  { value: 'SE', label: 'Sweden (SEK, VAT 25%)' },
  { value: 'NO', label: 'Norway (NOK, VAT 25%)' },
  { value: 'CH', label: 'Switzerland (CHF, VAT 7.7%)' },
  { value: 'JP', label: 'Japan (JPY, Sales Tax 10%)' },
  { value: 'SG', label: 'Singapore (SGD, GST 8%)' },
  { value: 'IN', label: 'India (INR, GST 18%)' },
  { value: 'BR', label: 'Brazil (BRL, Multiple 17%)' },
  { value: 'MX', label: 'Mexico (MXN, VAT 16%)' },
  { value: 'CUSTOM', label: 'Custom Configuration' }
];

// Currency options
const currencyOptions = [
  { value: 'USD', label: 'USD - US Dollar' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'GBP', label: 'GBP - British Pound' },
  { value: 'CAD', label: 'CAD - Canadian Dollar' },
  { value: 'AUD', label: 'AUD - Australian Dollar' },
  { value: 'JPY', label: 'JPY - Japanese Yen' },
  { value: 'CHF', label: 'CHF - Swiss Franc' },
  { value: 'SEK', label: 'SEK - Swedish Krona' },
  { value: 'NOK', label: 'NOK - Norwegian Krone' },
  { value: 'SGD', label: 'SGD - Singapore Dollar' },
  { value: 'INR', label: 'INR - Indian Rupee' },
  { value: 'BRL', label: 'BRL - Brazilian Real' },
  { value: 'MXN', label: 'MXN - Mexican Peso' }
];

export const createTaxConfigFormConfig = (): FormFactoryConfig => ({
  title: "Create Tax Configuration",
  description: "Configure tax settings for a country/region",
  layout: "two-column",
  submitLabel: "Create Tax Configuration",
  cancelLabel: "Cancel",
  sections: [
    {
      title: "Country Preset",
      description: "Select a country preset to auto-fill values, or choose Custom for manual entry",
      fields: [
        {
          name: 'countryPreset',
          label: 'Country Preset',
          type: 'select',
          required: false,
          options: countryPresetOptions,
          placeholder: 'Select a country preset or choose Custom...'
        }
      ]
    },
    {
      title: "Country Information",
      description: "Basic country and currency information",
      fields: [
        {
          name: 'country',
          label: 'Country Name',
          type: 'text',
          required: true,
          placeholder: 'Enter country name...'
        },
        {
          name: 'countryCode',
          label: 'Country Code',
          type: 'text',
          required: true,
          placeholder: 'Enter 2-3 letter country code (e.g., US, GB, IN)...'
        },
        {
          name: 'currency',
          label: 'Currency',
          type: 'select',
          required: true,
          options: currencyOptions,
          placeholder: 'Select currency...'
        }
      ]
    },
    {
      title: "Tax System Configuration",
      description: "Configure the tax system and default rates",
      fields: [
        {
          name: 'taxSystem',
          label: 'Tax System',
          type: 'select',
          required: true,
          options: taxSystemOptions,
          placeholder: 'Select tax system...'
        },
        {
          name: 'defaultTaxRate',
          label: 'Default Tax Rate (%)',
          type: 'number',
          required: true,
          placeholder: 'Enter default tax rate percentage...'
        },
        {
          name: 'taxNumber',
          label: 'Tax Registration Number',
          type: 'text',
          required: false,
          placeholder: 'Enter tax registration number (optional)...'
        }
      ]
    }
  ]
});

export type TaxConfigFormData = z.infer<typeof taxConfigValidationSchema>;