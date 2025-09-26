import { FormFactoryConfig } from '../FormFactory';
import * as z from 'zod';

export const createSupplierFormConfig = (
  onSubmit: (data: any) => Promise<void>,
  mode: 'create' | 'edit' = 'create'
): FormFactoryConfig => ({
  title: mode === 'create' ? 'Add New Supplier' : 'Edit Supplier',
  description: 'Enter supplier information and contact details',
  sections: [
    {
      title: 'Basic Information',
      fields: [
        {
          name: 'name',
          label: 'Supplier Name',
          type: 'text',
          placeholder: 'Enter supplier name',
          required: true,
          validation: z.string().min(1, 'Supplier name is required'),
          className: 'md:col-span-1'
        },
        {
          name: 'contact_person',
          label: 'Contact Person',
          type: 'text',
          placeholder: 'Enter contact person name',
          className: 'md:col-span-1'
        },
        {
          name: 'email',
          label: 'Email',
          type: 'email',
          placeholder: 'Enter email address',
          className: 'md:col-span-1'
        },
        {
          name: 'phone',
          label: 'Phone',
          type: 'text',
          placeholder: 'Enter phone number',
          className: 'md:col-span-1'
        },
        {
          name: 'address',
          label: 'Address',
          type: 'textarea',
          placeholder: 'Enter complete address',
          rows: 3,
          className: 'md:col-span-2'
        }
      ]
    },
    {
      title: 'Business Details',
      fields: [
        {
          name: 'payment_terms',
          label: 'Payment Terms',
          type: 'select',
          options: [
            { value: 'Net 15', label: 'Net 15 days' },
            { value: 'Net 30', label: 'Net 30 days' },
            { value: 'Net 45', label: 'Net 45 days' },
            { value: 'Net 60', label: 'Net 60 days' },
            { value: 'COD', label: 'Cash on Delivery' }
          ],
          defaultValue: 'Net 30',
          className: 'md:col-span-1'
        },
        {
          name: 'tax_id',
          label: 'Tax ID',
          type: 'text',
          placeholder: 'Enter tax ID number',
          className: 'md:col-span-1'
        },
        {
          name: 'notes',
          label: 'Notes',
          type: 'textarea',
          placeholder: 'Additional notes about the supplier',
          rows: 3,
          className: 'md:col-span-2'
        }
      ]
    }
  ],
  layout: 'two-column',
  submitLabel: mode === 'create' ? 'Add Supplier' : 'Update Supplier',
  showCancel: true
});