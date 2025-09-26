import { z } from 'zod';
import { FormFactoryConfig } from '../FormFactory';

// Validation schema for leave request form
export const scheduleLeaveValidationSchema = z.object({
  leaveType: z.string().min(1, 'Leave type is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  reason: z.string().optional()
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return new Date(data.startDate) <= new Date(data.endDate);
  }
  return true;
}, {
  message: "End date must be after start date",
  path: ["endDate"]
});

export type ScheduleLeaveFormData = z.infer<typeof scheduleLeaveValidationSchema>;

// Leave type options
export const leaveTypeOptions = [
  { value: 'annual', label: 'Annual Leave' },
  { value: 'sick', label: 'Sick Leave' },
  { value: 'personal', label: 'Personal Leave' },
  { value: 'maternity', label: 'Maternity Leave' },
  { value: 'paternity', label: 'Paternity Leave' },
  { value: 'emergency', label: 'Emergency Leave' },
  { value: 'unpaid', label: 'Unpaid Leave' }
];

export const scheduleLeaveFormConfig: FormFactoryConfig = {
  title: 'Schedule Leave Request',
  description: 'Submit a new leave request for approval',
  layout: 'single',
  submitLabel: 'Schedule Leave',
  cancelLabel: 'Cancel',
  sections: [
    {
      title: 'Leave Details',
      description: 'Specify the type and dates of your leave request',
      fields: [
        {
          name: 'leaveType',
          label: 'Leave Type',
          type: 'select',
          required: true,
          options: leaveTypeOptions,
          placeholder: 'Select leave type'
        }
      ]
    },
    
    {
      title: 'Leave Dates',
      description: 'Select the start and end dates for your leave',
      fields: [
        {
          name: 'startDate',
          label: 'Start Date',
          type: 'date',
          required: true,
          placeholder: 'Select start date'
        },
        {
          name: 'endDate',
          label: 'End Date',
          type: 'date',
          required: true,
          placeholder: 'Select end date'
        }
      ]
    },
    
    {
      title: 'Additional Information',
      description: 'Provide any additional details about your leave request',
      fields: [
        {
          name: 'reason',
          label: 'Reason (Optional)',
          type: 'textarea',
          placeholder: 'Reason for leave...',
          rows: 3
        }
      ]
    }
  ]
};