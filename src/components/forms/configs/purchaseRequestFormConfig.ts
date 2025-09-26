import { FormFactoryConfig } from '../FormFactory';
import * as z from 'zod';

export const createPurchaseRequestFormConfig = (
  onSubmit: (data: any) => Promise<void>,
  mode: 'create' | 'edit' = 'create'
): FormFactoryConfig => ({
  title: mode === 'create' ? 'Create Purchase Request' : 'Edit Purchase Request',
  description: 'Submit a purchase request for approval',
  sections: [
    {
      title: 'Request Details',
      fields: [
        {
          name: 'title',
          label: 'Request Title',
          type: 'text',
          required: true,
          placeholder: 'Enter request title',
          validation: z.string().min(1, 'Title is required'),
          className: 'md:col-span-2'
        },
        {
          name: 'department',
          label: 'Department',
          type: 'select',
          required: true,
          options: [
            { value: 'Veterinary', label: 'Veterinary' },
            { value: 'Nursing', label: 'Nursing' },
            { value: 'Administration', label: 'Administration' },
            { value: 'Laboratory', label: 'Laboratory' },
            { value: 'Pharmacy', label: 'Pharmacy' },
            { value: 'Maintenance', label: 'Maintenance' },
            { value: 'Reception', label: 'Reception' }
          ],
          className: 'md:col-span-1'
        },
        {
          name: 'priority',
          label: 'Priority',
          type: 'select',
          required: true,
          options: [
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
            { value: 'urgent', label: 'Urgent' }
          ],
          defaultValue: 'medium',
          className: 'md:col-span-1'
        },
        {
          name: 'needed_by_date',
          label: 'Needed By Date',
          type: 'date',
          className: 'md:col-span-1'
        },
        {
          name: 'estimated_cost',
          label: 'Estimated Cost',
          type: 'number',
          placeholder: 'Enter estimated cost',
          className: 'md:col-span-1'
        },
        {
          name: 'description',
          label: 'Description',
          type: 'textarea',
          placeholder: 'Describe what you need and why',
          rows: 4,
          className: 'md:col-span-2'
        },
        {
          name: 'business_justification',
          label: 'Business Justification',
          type: 'textarea',
          placeholder: 'Explain the business need for this request',
          rows: 3,
          className: 'md:col-span-2'
        }
      ]
    }
  ],
  layout: 'two-column',
  submitLabel: mode === 'create' ? 'Submit Request' : 'Update Request',
  showCancel: true
});