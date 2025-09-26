import { FormField } from '../../layouts/UnifiedForm';

export interface FormValidationConfig {
  [key: string]: {
    required?: string;
    min?: { value: number; message: string };
    max?: { value: number; message: string };
    pattern?: { value: RegExp; message: string };
  };
}

export const paymentFormFields: FormField[] = [
  {
    type: 'section',
    title: 'Invoice Information',
    fields: [
      {
        type: 'select',
        key: 'invoiceId',
        label: 'Select Invoice',
        required: true,
        options: [], // Will be populated dynamically
        placeholder: 'Select an invoice'
      },
      {
        type: 'text',
        key: 'clientName',
        label: 'Client Name',
        disabled: true,
        className: 'bg-muted'
      },
      {
        type: 'text',
        key: 'petName',
        label: 'Pet Name',
        disabled: true,
        className: 'bg-muted'
      }
    ]
  },
  {
    type: 'section',
    title: 'Payment Details',
    fields: [
      {
        type: 'number',
        key: 'amount',
        label: 'Payment Amount',
        required: true,
        placeholder: '0.00',
        min: 0.01
      },
      {
        type: 'select',
        key: 'paymentMethod',
        label: 'Payment Method',
        required: true,
        options: [
          { value: 'cash', label: 'Cash' },
          { value: 'credit_card', label: 'Credit Card' },
          { value: 'debit_card', label: 'Debit Card' },
          { value: 'check', label: 'Check' },
          { value: 'bank_transfer', label: 'Bank Transfer' },
          { value: 'insurance', label: 'Insurance' }
        ],
        placeholder: 'Select payment method'
      },
      {
        type: 'text',
        key: 'paymentDate',
        label: 'Payment Date',
        required: true
      },
      {
        type: 'text',
        key: 'reference',
        label: 'Reference Number',
        placeholder: 'Check #, Transaction ID, etc.'
      },
      {
        type: 'textarea',
        key: 'notes',
        label: 'Notes',
        placeholder: 'Additional payment notes...',
        rows: 3
      }
    ]
  }
];

export const paymentValidationConfig: FormValidationConfig = {
  invoiceId: {
    required: "Please select an invoice"
  },
  amount: {
    required: "Payment amount is required",
    min: { value: 0.01, message: "Amount must be greater than 0" }
  },
  paymentMethod: {
    required: "Payment method is required"
  },
  paymentDate: {
    required: "Payment date is required"
  }
};