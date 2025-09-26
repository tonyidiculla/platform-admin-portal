import { FormFactoryConfig } from '../FormFactory';
import * as z from 'zod';

export const createEmployeeFormConfig = (
  onSubmit: (data: any) => Promise<void>,
  mode: 'create' | 'edit' = 'create'
): FormFactoryConfig => ({
  title: mode === 'create' ? 'Add New Employee' : 'Edit Employee',
  description: 'Enter employee information and details',
  sections: [
    {
      title: 'Personal Information',
      fields: [
        {
          name: 'employee_id',
          label: 'Employee ID',
          type: 'text',
          placeholder: 'Auto-generated if empty',
          className: 'md:col-span-1'
        },
        {
          name: 'hire_date',
          label: 'Hire Date',
          type: 'date',
          required: true,
          validation: z.date(),
          className: 'md:col-span-1'
        },
        {
          name: 'first_name',
          label: 'First Name',
          type: 'text',
          required: true,
          validation: z.string().min(1, 'First name is required'),
          className: 'md:col-span-1'
        },
        {
          name: 'last_name',
          label: 'Last Name',
          type: 'text',
          required: true,
          validation: z.string().min(1, 'Last name is required'),
          className: 'md:col-span-1'
        },
        {
          name: 'email',
          label: 'Email',
          type: 'email',
          required: true,
          validation: z.string().email('Invalid email address'),
          className: 'md:col-span-1'
        },
        {
          name: 'phone',
          label: 'Phone',
          type: 'text',
          className: 'md:col-span-1'
        }
      ]
    },
    {
      title: 'Employment Details',
      fields: [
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
          name: 'position',
          label: 'Position',
          type: 'text',
          required: true,
          validation: z.string().min(1, 'Position is required'),
          className: 'md:col-span-1'
        },
        {
          name: 'employment_type',
          label: 'Employment Type',
          type: 'select',
          options: [
            { value: 'full_time', label: 'Full Time' },
            { value: 'part_time', label: 'Part Time' },
            { value: 'contract', label: 'Contract' },
            { value: 'temporary', label: 'Temporary' }
          ],
          defaultValue: 'full_time',
          className: 'md:col-span-1'
        },
        {
          name: 'salary',
          label: 'Salary',
          type: 'number',
          placeholder: 'Annual salary',
          className: 'md:col-span-1'
        },
        {
          name: 'hourly_rate',
          label: 'Hourly Rate',
          type: 'number',
          placeholder: 'Hourly rate',
          className: 'md:col-span-1'
        }
      ]
    },
    {
      title: 'Emergency Contact & Additional Information',
      fields: [
        {
          name: 'emergency_contact_name',
          label: 'Emergency Contact Name',
          type: 'text',
          className: 'md:col-span-1'
        },
        {
          name: 'emergency_contact_phone',
          label: 'Emergency Contact Phone',
          type: 'text',
          className: 'md:col-span-1'
        },
        {
          name: 'address',
          label: 'Address',
          type: 'textarea',
          rows: 3,
          className: 'md:col-span-2'
        },
        {
          name: 'notes',
          label: 'Notes',
          type: 'textarea',
          rows: 3,
          className: 'md:col-span-2'
        }
      ]
    }
  ],
  layout: 'two-column',
  submitLabel: mode === 'create' ? 'Add Employee' : 'Update Employee',
  showCancel: true
});