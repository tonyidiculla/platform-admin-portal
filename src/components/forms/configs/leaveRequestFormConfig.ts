import { FormField } from '../../layouts/UnifiedForm';

export interface FormValidationConfig {
  [key: string]: {
    required?: string;
    min?: { value: number; message: string };
    max?: { value: number; message: string };
    pattern?: { value: RegExp; message: string };
  };
}

export const leaveRequestFormFields: FormField[] = [
  {
    type: 'section',
    title: 'Leave Details',
    fields: [
      {
        type: 'select',
        key: 'leaveType',
        label: 'Leave Type',
        required: true,
        options: [
          { value: 'annual', label: 'Annual Leave' },
          { value: 'sick', label: 'Sick Leave' },
          { value: 'personal', label: 'Personal Leave' },
          { value: 'maternity', label: 'Maternity Leave' },
          { value: 'paternity', label: 'Paternity Leave' },
          { value: 'emergency', label: 'Emergency Leave' },
          { value: 'unpaid', label: 'Unpaid Leave' }
        ],
        placeholder: 'Select leave type'
      },
      {
        type: 'text',
        key: 'startDate',
        label: 'Start Date',
        required: true
      },
      {
        type: 'text',
        key: 'endDate',
        label: 'End Date',
        required: true
      },
      {
        type: 'textarea',
        key: 'reason',
        label: 'Reason (Optional)',
        placeholder: 'Reason for leave...',
        rows: 3
      }
    ]
  }
];

export const leaveRequestValidationConfig: FormValidationConfig = {
  leaveType: {
    required: "Leave type is required"
  },
  startDate: {
    required: "Start date is required"
  },
  endDate: {
    required: "End date is required"
  }
};