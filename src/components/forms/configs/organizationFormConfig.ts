// Organization form data interface for enhanced form handling// Simple organization form data interfaceexport interface OrganizationFormData {

export interface OrganizationFormData {

  entity_name: string;export interface OrganizationFormData {  entity_name: string;

  entity_type: string;

  email: string;  entity_name: string;  entity_type: string;

  billing_email?: string;

  country: string;  entity_type: string;  email: string;

  address?: string;

  city?: string;  email: string;  billing_email?: string;

  state?: string;

  postal_code?: string;  billing_email?: string;  country: string;

  phone?: string;

  website?: string;  country: string;  address?: string;

  contact_person?: string;

  assigned_manager_id?: string;  address?: string;  city?: string;

  assigned_manager_contact?: string;

  currency?: string;  city?: string;  state?: string;

  language?: string;

  vat_gst_number?: string;  state?: string;  postal_code?: string;

  emergency_contact_number?: string;

  notes?: string;  postal_code?: string;  phone?: string;

  description?: string;

  is_active: string;  phone?: string;  website?: string;

  

  // Owner fields  website?: string;  contact_person?: string;

  owner_first_name?: string;

  owner_last_name?: string;  contact_person?: string;  assigned_manager_id?: string;

  owner_email?: string;

  owner_user_id?: string;  assigned_manager_id?: string;  assigned_manager_contact?: string;

  assign_me_as_owner?: boolean;

    assigned_manager_contact?: string;  currency?: string;

  // Manager fields 

  manager_first_name?: string;  currency?: string;  language?: string;

  manager_last_name?: string;

  manager_email?: string;  language?: string;  vat_gst_number?: string;

  assign_me_as_manager?: boolean;

}  vat_gst_number?: string;  emergency_contact_number?: string;

  emergency_contact_number?: string;  notes?: string;

  notes?: string;  description?: string;

  description?: string;  is_active: string;

  is_active: string;  

    // Owner fields

  // Owner fields  owner_first_name?: string;

  owner_first_name?: string;  owner_last_name?: string;

  owner_last_name?: string;  owner_email?: string;

  owner_email?: string;  owner_user_id?: string;

  owner_user_id?: string;  assign_me_as_owner?: boolean;

  assign_me_as_owner?: boolean;  

    // Manager fields

  // Manager fields  manager_first_name?: string;

  manager_first_name?: string;  manager_last_name?: string;

  manager_last_name?: string;  manager_email?: string;

  manager_email?: string;  assign_me_as_manager?: boolean;

  assign_me_as_manager?: boolean;}

}  layout: 'two-column',
  sections: [
    {
      title: 'Basic Information',
      description: 'Essential organization details and contact information',
      fields: [
        {
          name: 'entity_name',
          label: 'Organization Name',
          type: 'text',
          placeholder: 'Enter organization name',
          required: true,
          className: 'md:col-span-2'
        },
        {
          name: 'entity_type',
          label: 'Entity Type',
          type: 'select',
          required: true,
          disabled: mode === 'edit',
          options: [
            { value: 'organization', label: 'Organization' },
            { value: 'hospital', label: 'Hospital' },
            { value: 'store', label: 'Store' },
            { value: 'estore', label: 'E-store' },
            { value: 'platform_management', label: 'Platform Management' }
          ],
          className: 'md:col-span-1'
        },
        {
          name: 'is_active',
          label: 'Status',
          type: 'select',
          required: true,
          options: [
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
            { value: 'pending', label: 'Pending' },
            { value: 'suspended', label: 'Suspended' }
          ],
          className: 'md:col-span-1'
        }
      ]
    },
    {
      title: 'Contact Information',
      description: 'Primary contact details for the organization',
      fields: [
        {
          name: 'email',
          label: 'Contact Email',
          type: 'email',
          placeholder: 'contact@organization.com',
          required: true,
          className: 'md:col-span-1'
        },
        {
          name: 'billing_email',
          label: 'Billing Email',
          type: 'email',
          placeholder: 'billing@organization.com (optional)',
          className: 'md:col-span-1'
        },
        {
          name: 'phone',
          label: 'Phone Number',
          type: 'text',
          placeholder: '+1 (555) 123-4567',
          className: 'md:col-span-1'
        },
        {
          name: 'contact_person',
          label: 'Contact Person',
          type: 'text',
          placeholder: 'Primary contact name',
          className: 'md:col-span-1'
        }
      ]
    },
    {
      title: 'Address Information',
      description: 'Physical location and address details',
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
          label: 'State/Province',
          type: 'text',
          placeholder: 'State or Province',
          className: 'md:col-span-1'
        },
        {
          name: 'postal_code',
          label: 'Postal Code',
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
      title: 'Owner Information',
      description: 'Organization owner details and assignment',
      fields: [
        {
          name: 'assign_me_as_owner',
          label: 'Assign me as owner',
          type: 'checkbox',
          gridColumn: 'full'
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
          label: 'Owner Email',
          type: 'email',
          placeholder: 'owner@organization.com',
          className: 'md:col-span-2'
        }
      ]
    },
    {
      title: 'Manager Information',
      description: 'Assigned manager details and selection',
      fields: [
        {
          name: 'assign_me_as_manager',
          label: 'Assign me as manager',
          type: 'checkbox',
          className: 'md:col-span-2',
          onChange: (checked: boolean, formData: any, setFormData: (data: any) => void) => {
            if (checked && currentUser) {
              const updatedData = {
                ...formData,
                assign_me_as_manager: checked,
                manager_email: currentUser.email || '',
                manager_first_name: currentUser.user_metadata?.first_name || '',
                manager_last_name: currentUser.user_metadata?.last_name || ''
              };
              setFormData(updatedData);
            } else {
              setFormData({
                ...formData,
                assign_me_as_manager: checked,
                manager_email: '',
                manager_first_name: '',
                manager_last_name: ''
              });
            }
          }
        },
        {
          name: 'manager_search',
          label: 'Search Manager',
          type: 'searchable-select',
          placeholder: 'Search for a manager...',
          options: managerOptions,
          onSearch: onManagerSearch,
          className: 'md:col-span-2',
          onChange: (value: string, formData: any, setFormData: (data: any) => void) => {
            const selectedManager = managerOptions.find(m => m.value === value);
            if (selectedManager) {
              setFormData({
                ...formData,
                manager_email: selectedManager.email || '',
                manager_first_name: selectedManager.first_name || '',
                manager_last_name: selectedManager.last_name || '',
                assign_me_as_manager: false
              });
            }
          }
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
          label: 'Manager Email',
          type: 'email',
          placeholder: 'manager@organization.com',
          className: 'md:col-span-2'
        }
      ]
    },
    {
      title: 'Additional Information',
      description: 'Optional organizational details and settings',
      fields: [
        {
          name: 'website',
          label: 'Website',
          type: 'text',
          placeholder: 'https://www.organization.com',
          className: 'md:col-span-1'
        },
        {
          name: 'currency',
          label: 'Currency',
          type: 'text',
          placeholder: 'USD',
          className: 'md:col-span-1'
        },
        {
          name: 'language',
          label: 'Language',
          type: 'text',
          placeholder: 'English',
          className: 'md:col-span-1'
        },
        {
          name: 'vat_gst_number',
          label: 'VAT/GST Number',
          type: 'text',
          placeholder: 'Tax identification number',
          className: 'md:col-span-1'
        },
        {
          name: 'emergency_contact_number',
          label: 'Emergency Contact',
          type: 'text',
          placeholder: 'Emergency contact number',
          className: 'md:col-span-2'
        },
        {
          name: 'description',
          label: 'Description',
          type: 'textarea',
          placeholder: 'Organization description...',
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
    }
  ],
  defaultValues: {
    entity_type: 'organization',
    is_active: 'active',
    country: 'United States',
    assign_me_as_owner: false,
    assign_me_as_manager: false,
    ...initialData
  }
});