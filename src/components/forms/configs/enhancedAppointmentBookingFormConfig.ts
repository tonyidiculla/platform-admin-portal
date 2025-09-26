import { z } from 'zod';
import { FormFactoryConfig } from '../FormFactory';

// Enhanced appointment booking validation schema
export const enhancedAppointmentBookingValidationSchema = z.object({
  pet_id: z.string().min(1, 'Please select a pet'),
  veterinarian_id: z.string().min(1, 'Please select a veterinarian'),
  appointment_date: z.string().min(1, 'Please select a date'),
  appointment_time: z.string().min(1, 'Please select a time'),
  appointment_type: z.string().min(1, 'Please select appointment type'),
  priority: z.string().min(1, 'Please select priority level'),
  duration_minutes: z.number().min(10, 'Duration must be at least 10 minutes').max(240, 'Duration cannot exceed 4 hours'),
  chief_complaint: z.string().min(1, 'Please describe the chief complaint'),
  notes: z.string().optional()
});

export type EnhancedAppointmentBookingFormData = z.infer<typeof enhancedAppointmentBookingValidationSchema>;

// Appointment type options with durations
export const appointmentTypes = [
  { value: 'consultation', label: 'General Consultation (30 min)' },
  { value: 'vaccination', label: 'Vaccination (20 min)' },
  { value: 'surgery', label: 'Surgery (120 min)' },
  { value: 'dental', label: 'Dental Care (60 min)' },
  { value: 'emergency', label: 'Emergency (45 min)' },
  { value: 'follow_up', label: 'Follow-up (20 min)' }
];

// Priority levels
export const priorityLevels = [
  { value: 'routine', label: 'Routine' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'emergency', label: 'Emergency' }
];

// Time slots
export const timeSlots = [
  { value: '08:00', label: '8:00 AM' },
  { value: '08:30', label: '8:30 AM' },
  { value: '09:00', label: '9:00 AM' },
  { value: '09:30', label: '9:30 AM' },
  { value: '10:00', label: '10:00 AM' },
  { value: '10:30', label: '10:30 AM' },
  { value: '11:00', label: '11:00 AM' },
  { value: '11:30', label: '11:30 AM' },
  { value: '12:00', label: '12:00 PM' },
  { value: '12:30', label: '12:30 PM' },
  { value: '13:00', label: '1:00 PM' },
  { value: '13:30', label: '1:30 PM' },
  { value: '14:00', label: '2:00 PM' },
  { value: '14:30', label: '2:30 PM' },
  { value: '15:00', label: '3:00 PM' },
  { value: '15:30', label: '3:30 PM' },
  { value: '16:00', label: '4:00 PM' },
  { value: '16:30', label: '4:30 PM' },
  { value: '17:00', label: '5:00 PM' },
  { value: '17:30', label: '5:30 PM' },
  { value: '18:00', label: '6:00 PM' },
  { value: '18:30', label: '6:30 PM' }
];

export const createEnhancedAppointmentBookingFormConfig = (
  petOptions: Array<{ value: string; label: string }> = [],
  veterinarianOptions: Array<{ value: string; label: string }> = []
): FormFactoryConfig => ({
  title: "Enhanced Appointment Booking",
  description: "Schedule a comprehensive appointment with detailed information",
  layout: "two-column",
  submitLabel: "Book Appointment",
  cancelLabel: "Cancel",
  sections: [
    {
      title: "Patient & Provider",
      description: "Select the pet and veterinarian for this appointment",
      fields: [
        {
          name: 'pet_id',
          label: 'Select Pet',
          type: 'select',
          required: true,
          options: petOptions,
          placeholder: 'Choose a pet...'
        },
        {
          name: 'veterinarian_id',
          label: 'Select Veterinarian',
          type: 'select',
          required: true,
          options: veterinarianOptions,
          placeholder: 'Choose a veterinarian...'
        }
      ]
    },
    
    {
      title: "Appointment Scheduling",
      description: "Choose date, time, and appointment details",
      fields: [
        {
          name: 'appointment_date',
          label: 'Appointment Date',
          type: 'date',
          required: true,
          placeholder: 'Select date'
        },
        {
          name: 'appointment_time',
          label: 'Appointment Time',
          type: 'select',
          required: true,
          options: timeSlots,
          placeholder: 'Select time slot'
        },
        {
          name: 'appointment_type',
          label: 'Appointment Type',
          type: 'select',
          required: true,
          options: appointmentTypes,
          placeholder: 'Select appointment type'
        },
        {
          name: 'priority',
          label: 'Priority Level',
          type: 'select',
          required: true,
          options: priorityLevels,
          defaultValue: 'routine'
        }
      ]
    },
    
    {
      title: "Medical Information",
      description: "Provide details about the visit and any concerns",
      fields: [
        {
          name: 'duration_minutes',
          label: 'Duration (minutes)',
          type: 'number',
          required: true,
          defaultValue: 30,
          placeholder: '30'
        },
        {
          name: 'chief_complaint',
          label: 'Chief Complaint',
          type: 'textarea',
          required: true,
          placeholder: 'Describe the main reason for this visit...',
          rows: 3
        },
        {
          name: 'notes',
          label: 'Additional Notes',
          type: 'textarea',
          placeholder: 'Any additional information or special requests...',
          rows: 3
        }
      ]
    }
  ]
});