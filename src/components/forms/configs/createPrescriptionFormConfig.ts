import { z } from 'zod';
import { FormFactoryConfig } from '../FormFactory';

// Medication item validation schema
const medicationItemSchema = z.object({
  medication_name: z.string().min(1, 'Medication name is required'),
  dosage: z.string().min(1, 'Dosage is required'),
  route: z.enum(['oral', 'injectable', 'topical', 'inhalation', 'other']),
  frequency: z.string().min(1, 'Frequency is required'),
  duration_days: z.number().min(1, 'Duration must be at least 1 day'),
  quantity_prescribed: z.number().min(1, 'Quantity must be at least 1'),
  refills_allowed: z.number().min(0, 'Refills cannot be negative'),
  instructions: z.string().optional(),
  unit_price: z.number().min(0, 'Unit price cannot be negative')
});

// Main prescription validation schema
export const createPrescriptionValidationSchema = z.object({
  prescriptionDate: z.string().min(1, 'Prescription date is required'),
  prescriberName: z.string().min(1, 'Prescriber name is required'),
  // Note: We'll handle medications array separately due to FormFactory limitations
  medication_name: z.string().min(1, 'At least one medication is required'),
  dosage: z.string().min(1, 'Dosage is required'),
  route: z.enum(['oral', 'injectable', 'topical', 'inhalation', 'other']),
  frequency: z.string().min(1, 'Frequency is required'),
  duration_days: z.number().min(1, 'Duration must be at least 1 day'),
  quantity_prescribed: z.number().min(1, 'Quantity must be at least 1'),
  refills_allowed: z.number().min(0, 'Refills cannot be negative'),
  instructions: z.string().optional(),
  unit_price: z.number().min(0, 'Unit price cannot be negative'),
  notes: z.string().optional()
});

export type CreatePrescriptionFormData = z.infer<typeof createPrescriptionValidationSchema>;

// Medication route options
export const medicationRoutes = [
  { value: 'oral', label: 'Oral (PO)' },
  { value: 'injectable', label: 'Injectable (SQ/IM/IV)' },
  { value: 'topical', label: 'Topical' },
  { value: 'inhalation', label: 'Inhalation' },
  { value: 'other', label: 'Other' }
];

// Frequency options
export const frequencyOptions = [
  { value: 'Once daily (q24h)', label: 'Once daily (q24h)' },
  { value: 'Twice daily (q12h)', label: 'Twice daily (q12h)' },
  { value: 'Three times daily (q8h)', label: 'Three times daily (q8h)' },
  { value: 'Four times daily (q6h)', label: 'Four times daily (q6h)' },
  { value: 'Every other day', label: 'Every other day' },
  { value: 'Weekly', label: 'Weekly' },
  { value: 'As needed (PRN)', label: 'As needed (PRN)' },
  { value: 'As directed', label: 'As directed' }
];

export const createPrescriptionFormConfig: FormFactoryConfig = {
  title: 'Create New Prescription',
  description: 'Create a prescription with medication details',
  layout: 'two-column',
  submitLabel: 'Create Prescription',
  cancelLabel: 'Cancel',
  sections: [
    {
      title: 'Prescription Information',
      description: 'Basic prescription details',
      fields: [
        {
          name: 'prescriptionDate',
          label: 'Prescription Date',
          type: 'date',
          required: true,
          placeholder: 'Select prescription date'
        },
        {
          name: 'prescriberName',
          label: 'Prescriber Name',
          type: 'text',
          required: true,
          placeholder: 'Dr. Name'
        }
      ]
    },
    
    {
      title: 'Primary Medication',
      description: 'Main medication details (additional medications can be added after creation)',
      fields: [
        {
          name: 'medication_name',
          label: 'Medication Name',
          type: 'text',
          required: true,
          placeholder: 'Enter medication name'
        },
        {
          name: 'dosage',
          label: 'Dosage',
          type: 'text',
          required: true,
          placeholder: 'e.g., 250mg, 1 tablet'
        },
        {
          name: 'route',
          label: 'Route',
          type: 'select',
          required: true,
          options: medicationRoutes,
          placeholder: 'Select route'
        },
        {
          name: 'frequency',
          label: 'Frequency',
          type: 'select',
          required: true,
          options: frequencyOptions,
          placeholder: 'Select frequency'
        }
      ]
    },
    
    {
      title: 'Medication Details',
      description: 'Quantity, duration, and pricing information',
      fields: [
        {
          name: 'duration_days',
          label: 'Duration (days)',
          type: 'number',
          required: true,
          defaultValue: 7
        },
        {
          name: 'quantity_prescribed',
          label: 'Quantity Prescribed',
          type: 'number',
          required: true,
          defaultValue: 1
        },
        {
          name: 'refills_allowed',
          label: 'Refills Allowed',
          type: 'number',
          required: true,
          defaultValue: 0
        },
        {
          name: 'unit_price',
          label: 'Unit Price',
          type: 'number',
          defaultValue: 0,
          placeholder: '0.00'
        }
      ]
    },
    
    {
      title: 'Instructions & Notes',
      description: 'Additional instructions and notes',
      fields: [
        {
          name: 'instructions',
          label: 'Medication Instructions',
          type: 'textarea',
          placeholder: 'Special instructions for this medication',
          rows: 2
        },
        {
          name: 'notes',
          label: 'Additional Notes',
          type: 'textarea',
          placeholder: 'Any additional notes or instructions',
          rows: 3
        }
      ]
    }
  ]
};