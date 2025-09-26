import { FormFactoryConfig } from '../FormFactory';
import * as z from 'zod';

export const createPurchaseOrderFormConfig = (
  onSubmit: (data: any) => Promise<void>,
  suppliers: Array<{ id: string; name: string }> = [],
  mode: 'create' | 'edit' = 'create'
): FormFactoryConfig => ({
  title: mode === 'create' ? 'Create New Purchase Order' : 'Edit Purchase Order',
  description: 'Create a new purchase order for your suppliers',
  sections: [
    {
      title: 'Order Details',
      fields: [
        {
          name: 'supplier_id',
          label: 'Supplier',
          type: 'select',
          required: true,
          options: suppliers.map(supplier => ({ value: supplier.id, label: supplier.name })),
          validation: z.string().min(1, 'Supplier is required'),
          className: 'md:col-span-1'
        },
        {
          name: 'expected_delivery_date',
          label: 'Expected Delivery Date',
          type: 'date',
          className: 'md:col-span-1'
        },
        {
          name: 'notes',
          label: 'Notes',
          type: 'textarea',
          placeholder: 'Additional notes or instructions',
          rows: 3,
          className: 'md:col-span-2'
        },
        {
          name: 'terms_conditions',
          label: 'Terms & Conditions',
          type: 'textarea',
          placeholder: 'Terms and conditions for this purchase order',
          rows: 3,
          className: 'md:col-span-2'
        }
      ]
    }
  ],
  layout: 'two-column',
  submitLabel: mode === 'create' ? 'Create Purchase Order' : 'Update Purchase Order',
  showCancel: true
});