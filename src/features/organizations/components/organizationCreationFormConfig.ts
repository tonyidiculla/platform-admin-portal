import { z } from 'zod';
import { FormFactoryConfig } from '@/components/forms/FormFactory';

// Define form validation schema
export const organizationFormValidationSchema = z.object({
  // Company Details
  entity_name: z.string().min(1, 'Organization name is required').max(255, 'Organization name is too long'),
  entity_type: z.enum(['organization', 'hospital', 'estore', 'pstore', 'channel_partner']).default('organization'),
  brand_name: z.string().optional(),
  incorporation_date: z.string().optional(),
  business_registration_number: z.string().optional(),
  certificate_of_incorporation_url: z.string().optional(),
  is_regulated: z.boolean().default(false),
  vat_gst_number: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postal_code: z.string().optional(),
  country: z.string().min(1, 'Country is required'),

  // Owner Information
  assign_me_as_owner: z.boolean().default(false),
  owner_platform_id: z.string().optional(),
  owner_first_name: z.string().optional(),
  owner_last_name: z.string().optional(),
  owner_email: z.string().email('Invalid email address').optional().or(z.literal('')),

  // Manager Information
  assign_me_as_manager: z.boolean().default(false),
  manager_platform_id: z.string().optional(),
  manager_first_name: z.string().optional(),
  manager_last_name: z.string().optional(),
  manager_email: z.string().email('Invalid email address').optional().or(z.literal('')),

  // Others
  licenses: z.string().optional(),
  accreditations: z.string().optional(),
  notes: z.string().optional(),

  // Organization Preferences
  website: z.string().optional(),
  currency: z.string().default('USD'),
  language: z.string().default('English'),
  status: z.enum(['active', 'inactive', 'pending', 'suspended']).default('active'),
  logo_storage: z.string().optional(),
  primary_colour: z.string().optional(),
  secondary_colour: z.string().optional(),
  accent_colour: z.string().optional(),
});

// Entity type options
export const entityTypeOptions = [
  { value: 'organization', label: 'Organization' },
  { value: 'hospital', label: 'Hospital' },
  { value: 'estore', label: 'E-store' },
  { value: 'pstore', label: 'P-store' },
  { value: 'channel_partner', label: 'Channel Partner' }
];

// Status options
export const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'pending', label: 'Pending' },
  { value: 'suspended', label: 'Suspended' }
];

// Currency options
export const currencyOptions = [
  { value: 'USD', label: 'US Dollar (USD)' },
  { value: 'EUR', label: 'Euro (EUR)' },
  { value: 'GBP', label: 'British Pound (GBP)' },
  { value: 'INR', label: 'Indian Rupee (INR)' },
  { value: 'CAD', label: 'Canadian Dollar (CAD)' },
  { value: 'AUD', label: 'Australian Dollar (AUD)' }
];

// Language options
export const languageOptions = [
  { value: 'English', label: 'English' },
  { value: 'Spanish', label: 'Spanish' },
  { value: 'French', label: 'French' },
  { value: 'German', label: 'German' },
  { value: 'Italian', label: 'Italian' },
  { value: 'Portuguese', label: 'Portuguese' },
  { value: 'Hindi', label: 'Hindi' }
];

export const createOrganizationFormConfig = (
  mode: 'create' | 'edit' = 'create',
  initialData?: any,
  onManagerSearch?: (searchTerm: string) => Promise<any[]>
): FormFactoryConfig => ({
  title: mode === 'create' ? "Create Organization" : "Edit Organization",
  description: mode === 'create' 
    ? "Add a new organization to the platform with comprehensive details" 
    : "Update organization information and settings",
  layout: "two-column",
  submitLabel: mode === 'create' ? "Create Organization" : "Update Organization",
  cancelLabel: "Cancel",
  showCancel: true,
  
  sections: [
    {
      title: "Company Details",
      description: "Essential organization information and business details",
      fields: [
        {
          name: 'entity_name',
          label: 'Organization Name',
          type: 'text',
          placeholder: 'Enter organization name',
          required: true,
          className: 'md:col-span-1'
        },
        ...(mode === 'create' ? [{
          name: 'entity_platform_id_display',
          label: 'Platform ID (Auto-generated)',
          type: 'text' as const,
          disabled: true,
          placeholder: 'Generated on save',
          className: 'md:col-span-1'
        }] : [{
          name: 'entity_platform_id',
          label: 'Platform ID',
          type: 'text' as const,
          disabled: true,
          className: 'md:col-span-1'
        }]),

        {
          name: 'brand_name',
          label: 'Brand Name',
          type: 'text',
          placeholder: 'Enter brand name',
          className: 'md:col-span-1'
        },
        {
          name: 'incorporation_date',
          label: 'Incorporation Date',
          type: 'date',
          className: 'md:col-span-1'
        },
        {
          name: 'business_registration_number',
          label: 'Business Registration Number',
          type: 'text',
          placeholder: 'Enter registration number',
          className: 'md:col-span-1'
        },
        {
          name: 'certificate_of_incorporation_url',
          label: 'Certificate of Incorporation',
          type: 'file',
          placeholder: 'Upload certificate document',
          accept: '.pdf,.jpg,.jpeg,.png',
          className: 'md:col-span-2'
        },
        {
          name: 'is_regulated',
          label: 'Regulated Entity?',
          type: 'checkbox',
          className: 'md:col-span-2'
        },
        {
          name: 'vat_gst_number',
          label: 'GST/VAT Number',
          type: 'text',
          placeholder: 'Enter GST/VAT number',
          className: 'md:col-span-1'
        },
        {
          name: 'phone',
          label: 'Contact Number',
          type: 'text',
          placeholder: '+1 (555) 123-4567',
          className: 'md:col-span-1'
        }
      ]
    },
    {
      title: "Address Information",
      description: "Physical location and address details",
      fields: [
        {
          name: 'address',
          label: 'Address',
          type: 'text',
          placeholder: 'Street address',
          className: 'md:col-span-2'
        },
        {
          name: 'city',
          label: 'City',
          type: 'text',
          placeholder: 'City',
          className: 'md:col-span-1'
        },
        {
          name: 'state',
          label: 'State',
          type: 'text',
          placeholder: 'State/Province',
          className: 'md:col-span-1'
        },
        {
          name: 'postal_code',
          label: 'Post Code',
          type: 'text',
          placeholder: 'ZIP/Postal Code',
          className: 'md:col-span-1'
        },
        {
          name: 'country',
          label: 'Country',
          type: 'text',
          placeholder: 'Country',
          required: true,
          className: 'md:col-span-1'
        }
      ]
    },
    {
      title: "Owner Information",
      description: "Organization owner details and assignment",
      fields: [
        {
          name: 'assign_me_as_owner',
          label: 'Assign me as owner',
          type: 'checkbox',
          className: 'md:col-span-2'
        },
        {
          name: 'owner_platform_id',
          label: 'Owner ID',
          type: 'text',
          placeholder: 'Owner platform ID',
          className: 'md:col-span-2'
        },
        {
          name: 'owner_first_name',
          label: 'Owner First Name',
          type: 'text',
          placeholder: 'First name',
          className: 'md:col-span-1'
        },
        {
          name: 'owner_last_name',
          label: 'Owner Last Name',
          type: 'text',
          placeholder: 'Last name',
          className: 'md:col-span-1'
        },
        {
          name: 'owner_email',
          label: 'Owner Email ID',
          type: 'email',
          placeholder: 'owner@organization.com',
          className: 'md:col-span-2'
        }
      ]
    },
    {
      title: "Manager Information",
      description: "Assigned manager details and selection",
      fields: [
        {
          name: 'assign_me_as_manager',
          label: 'Assign me as manager',
          type: 'checkbox',
          className: 'md:col-span-2'
        },
        ...(onManagerSearch ? [{
          name: 'manager_search',
          label: 'Search Manager',
          type: 'text' as const,
          placeholder: 'Search for a manager by name or email...',
          className: 'md:col-span-2'
        }] : []),
        {
          name: 'manager_platform_id',
          label: 'Manager ID',
          type: 'text',
          placeholder: 'Manager platform ID',
          className: 'md:col-span-2'
        },
        {
          name: 'manager_first_name',
          label: 'Manager First Name',
          type: 'text',
          placeholder: 'First name',
          className: 'md:col-span-1'
        },
        {
          name: 'manager_last_name',
          label: 'Manager Last Name',
          type: 'text',
          placeholder: 'Last name',
          className: 'md:col-span-1'
        },
        {
          name: 'manager_email',
          label: 'Manager Email ID',
          type: 'email',
          placeholder: 'manager@organization.com',
          className: 'md:col-span-2'
        }
      ]
    },
    {
      title: "Others",
      description: "Additional licenses, accreditations and notes",
      fields: [
        {
          name: 'licenses',
          label: 'Licenses',
          type: 'textarea',
          placeholder: 'Enter license information...',
          rows: 3,
          className: 'md:col-span-2'
        },
        {
          name: 'accreditations',
          label: 'Accreditations',
          type: 'textarea',
          placeholder: 'Enter accreditation information...',
          rows: 3,
          className: 'md:col-span-2'
        },
        {
          name: 'notes',
          label: 'Notes',
          type: 'textarea',
          placeholder: 'Internal notes...',
          rows: 2,
          className: 'md:col-span-2'
        }
      ]
    },
    {
      title: "Organization Preferences",
      description: "Branding, localization and system preferences",
      fields: [
        {
          name: 'website',
          label: 'Website',
          type: 'text',
          placeholder: 'https://www.organization.com',
          className: 'md:col-span-2'
        },
        {
          name: 'currency',
          label: 'Currency',
          type: 'select',
          options: currencyOptions,
          className: 'md:col-span-1'
        },
        {
          name: 'language',
          label: 'Language',
          type: 'select',
          options: languageOptions,
          className: 'md:col-span-1'
        },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: statusOptions,
          required: true,
          className: 'md:col-span-1'
        },
        {
          name: 'logo_storage',
          label: 'Organization Logo',
          type: 'file',
          placeholder: 'Upload organization logo',
          accept: '.jpg,.jpeg,.png,.svg',
          className: 'md:col-span-2'
        },
        {
          name: 'primary_colour',
          label: 'Primary Brand Colour',
          type: 'color',
          placeholder: '#3B82F6',
          className: 'md:col-span-1'
        },
        {
          name: 'secondary_colour',
          label: 'Secondary Brand Colour',
          type: 'color',
          placeholder: '#6B7280',
          className: 'md:col-span-1'
        },
        {
          name: 'accent_colour',
          label: 'Accent Colour',
          type: 'color',
          placeholder: '#10B981',
          className: 'md:col-span-1'
        }
      ]
    }
  ]
});