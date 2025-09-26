import { z } from 'zod';
import { FormFactoryConfig } from '../FormFactory';

// Define form validation schema
export const createPaymentValidationSchema = z.object({
  invoiceId: z.string().min(1, 'Please select an invoice'),
  clientName: z.string().min(1, 'Client name is required'),
  petName: z.string().min(1, 'Pet name is required'),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  paymentMethod: z.enum(['cash', 'credit_card', 'debit_card', 'check', 'bank_transfer', 'insurance']),
  paymentDate: z.string().min(1, 'Payment date is required'),
  reference: z.string().optional(),
  notes: z.string().optional()
});

// Payment method options
const paymentMethodOptions = [
  { value: 'cash', label: 'Cash' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'debit_card', label: 'Debit Card' },
  { value: 'check', label: 'Check' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'insurance', label: 'Insurance' }
];

export const createPaymentFormConfig = (
  invoiceOptions: Array<{ value: string; label: string }> = []
): FormFactoryConfig => ({
  title: "Record Payment",
  description: "Record a payment received from a client",
  layout: "two-column",
  submitLabel: "Record Payment",
  cancelLabel: "Cancel",
  sections: [
    {
      title: "Invoice Selection",
      description: "Select the invoice this payment is for",
      fields: [
        {
          name: 'invoiceId',
          label: 'Select Invoice',
          type: 'select',
          required: true,
          options: invoiceOptions,
          placeholder: 'Choose an invoice...'
        }
      ]
    },
    {
      title: "Client Information",
      description: "Client and pet details (auto-filled from invoice)",
      fields: [
        {
          name: 'clientName',
          label: 'Client Name',
          type: 'text',
          required: true,
          placeholder: 'Client name...'
        },
        {
          name: 'petName',
          label: 'Pet Name',
          type: 'text',
          required: true,
          placeholder: 'Pet name...'
        }
      ]
    },
    {
      title: "Payment Details",
      description: "Payment amount, method, and date",
      fields: [
        {
          name: 'amount',
          label: 'Payment Amount',
          type: 'number',
          required: true,
          placeholder: 'Enter payment amount...'
        },
        {
          name: 'paymentMethod',
          label: 'Payment Method',
          type: 'select',
          required: true,
          options: paymentMethodOptions,
          placeholder: 'Select payment method...'
        },
        {
          name: 'paymentDate',
          label: 'Payment Date',
          type: 'date',
          required: true
        },
        {
          name: 'reference',
          label: 'Reference Number',
          type: 'text',
          required: false,
          placeholder: 'Transaction/Check reference number (optional)...'
        }
      ]
    },
    {
      title: "Additional Information",
      description: "Notes and additional details about the payment",
      fields: [
        {
          name: 'notes',
          label: 'Notes',
          type: 'textarea',
          required: false,
          placeholder: 'Additional notes about the payment (optional)...'
        }
      ]
    }
  ]
});

export type CreatePaymentFormData = z.infer<typeof createPaymentValidationSchema>;