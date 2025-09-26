import { FormField } from '../../layouts/UnifiedForm';

export interface FormValidationConfig {
  [key: string]: {
    required?: string;
    min?: { value: number; message: string };
    max?: { value: number; message: string };
    pattern?: { value: RegExp; message: string };
  };
}

export const invoiceFormFields: FormField[] = [
  {
    type: 'section',
    title: 'Client Information',
    fields: [
      {
        type: 'text',
        key: 'clientName',
        label: 'Client Name',
        required: true,
        placeholder: 'Enter client name'
      },
      {
        type: 'email',
        key: 'clientEmail',
        label: 'Email',
        placeholder: 'client@example.com'
      },
      {
        type: 'text',
        key: 'petName',
        label: 'Pet Name',
        placeholder: 'Enter pet name'
      },
      {
        type: 'select',
        key: 'petSpecies',
        label: 'Species',
        options: [
          { value: 'dog', label: 'Dog' },
          { value: 'cat', label: 'Cat' },
          { value: 'bird', label: 'Bird' },
          { value: 'rabbit', label: 'Rabbit' },
          { value: 'reptile', label: 'Reptile' },
          { value: 'other', label: 'Other' }
        ],
        placeholder: 'Select species'
      }
    ]
  },
  {
    type: 'section',
    title: 'Invoice Details',
    fields: [
      {
        type: 'text',
        key: 'invoiceDate',
        label: 'Invoice Date',
        required: true
      },
      {
        type: 'text',
        key: 'dueDate',
        label: 'Due Date'
      }
    ]
  },
  {
    type: 'section',
    title: 'Additional Information',
    fields: [
      {
        type: 'textarea',
        key: 'notes',
        label: 'Notes',
        placeholder: 'Additional notes or terms...',
        rows: 4
      },
      {
        type: 'number',
        key: 'discount',
        label: 'Discount (%)',
        placeholder: '0.00',
        min: 0,
        max: 100
      },
      {
        type: 'number',
        key: 'tax',
        label: 'Tax (%)',
        placeholder: '8.50',
        min: 0,
        max: 100
      }
    ]
  }
];

export const invoiceValidationConfig: FormValidationConfig = {
  clientName: {
    required: "Client name is required"
  },
  invoiceDate: {
    required: "Invoice date is required"
  },
  clientEmail: {
    pattern: {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: "Please enter a valid email address"
    }
  },
  discount: {
    min: { value: 0, message: "Discount cannot be negative" },
    max: { value: 100, message: "Discount cannot exceed 100%" }
  },
  tax: {
    min: { value: 0, message: "Tax cannot be negative" },
    max: { value: 100, message: "Tax cannot exceed 100%" }
  }
};