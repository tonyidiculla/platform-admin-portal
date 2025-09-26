import { z } from 'zod';
import { FormFactoryConfig } from '../FormFactory';

// Define form validation schema
export const appointmentBookingValidationSchema = z.object({
  pet_id: z.string().min(1, 'Please select a pet'),
  veterinarian_id: z.string().min(1, 'Please select a veterinarian'),
  appointment_date: z.string().min(1, 'Please select a date'),
  appointment_time: z.string().min(1, 'Please select a time'),
  duration_minutes: z.number().min(10, 'Duration must be at least 10 minutes').max(240, 'Duration cannot exceed 4 hours'),
  appointment_type: z.enum(['consultation', 'vaccination', 'surgery', 'dental', 'emergency', 'follow_up']),
  priority: z.enum(['routine', 'urgent', 'emergency']),
  chief_complaint: z.string().min(1, 'Please describe the chief complaint'),
  notes: z.string().optional()
});

// Priority options
const priorityOptions = [
  { value: 'routine', label: 'Routine' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'emergency', label: 'Emergency' }
];

// Appointment type options with durations
const appointmentTypeOptions = [
  { value: 'consultation', label: 'General Consultation (30 min)' },
  { value: 'vaccination', label: 'Vaccination (20 min)' },
  { value: 'surgery', label: 'Surgery (120 min)' },
  { value: 'dental', label: 'Dental Care (60 min)' },
  { value: 'emergency', label: 'Emergency (45 min)' },
  { value: 'follow_up', label: 'Follow-up (20 min)' }
];

// Time slot options
const timeSlotOptions = [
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

export const createAppointmentBookingFormConfig = (
  petOptions: Array<{ value: string; label: string }> = [],
  veterinarianOptions: Array<{ value: string; label: string }> = []
): FormFactoryConfig => ({
  title: "Book Appointment",
  description: "Schedule an appointment for your pet with one of our veterinarians",
  layout: "two-column",
  submitLabel: "Book Appointment",
  cancelLabel: "Cancel",
  sections: [
    {
      title: "Pet & Veterinarian",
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
      title: "Appointment Schedule",
      description: "Choose the date, time, and duration for the appointment",
      fields: [
        {
          name: 'appointment_date',
          label: 'Appointment Date',
          type: 'date',
          required: true
        },
        {
          name: 'appointment_time',
          label: 'Appointment Time',
          type: 'select',
          required: true,
          options: timeSlotOptions,
          placeholder: 'Select time...'
        },
        {
          name: 'appointment_type',
          label: 'Appointment Type',
          type: 'select',
          required: true,
          options: appointmentTypeOptions,
          placeholder: 'Select appointment type...'
        },
        {
          name: 'priority',
          label: 'Priority',
          type: 'select',
          required: true,
          options: priorityOptions,
          placeholder: 'Select priority...'
        }
      ]
    },
    {
      title: "Medical Information",
      description: "Provide details about the pet's condition",
      fields: [
        {
          name: 'chief_complaint',
          label: 'Chief Complaint',
          type: 'textarea',
          required: true,
          placeholder: 'Please describe the main reason for this visit...'
        },
        {
          name: 'notes',
          label: 'Additional Notes',
          type: 'textarea',
          required: false,
          placeholder: 'Any additional information or special requests...'
        }
      ]
    }
  ]
});

export type AppointmentBookingFormData = z.infer<typeof appointmentBookingValidationSchema>;