import { z } from 'zod';
import { FormFactoryConfig } from '../FormFactory';

// Define form validation schema
export const hospitalCreateFormValidationSchema = z.object({
  // Basic Information
  entity_name: z.string().min(1, 'Hospital name is required').max(255, 'Hospital name is too long'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required'),
  address_line1: z.string().min(1, 'Address is required'),
  address_line2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State/Province is required'),
  postal_code: z.string().min(1, 'Postal code is required'),
  country: z.string().min(1, 'Country is required'),
  currency: z.string().min(1, 'Currency is required'),
  language: z.string().min(1, 'Language is required'),
  description: z.string().optional(),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  
  // Manager Information
  assignSelf: z.boolean().default(false),
  manager_name: z.string().optional(),
  manager_email: z.string().email('Invalid manager email').optional().or(z.literal('')),
  emergency_contact: z.string().optional(),
  
  // Hospital Details
  practice_type: z.enum(['small_animal', 'large_animal', 'exotic', 'mixed_practice']).default('small_animal'),
  capacity: z.string().transform((val) => val ? parseInt(val, 10) : 0),
  treatment_rooms: z.string().transform((val) => val ? parseInt(val, 10) : 0),
  surgical_suites: z.string().transform((val) => val ? parseInt(val, 10) : 0),
  chief_veterinarian_name: z.string().optional(),
  chief_veterinarian_contact: z.string().optional(),
  waste_management_protocol: z.string().optional(),
  medical_waste_type: z.enum(['general_medical', 'pathological', 'pharmaceutical', 'chemotherapy']).default('general_medical'),
  medical_equipment: z.string().optional(),
  veterinary_specialties: z.array(z.string()).default([]),
  veterinary_license_number: z.string().optional(),
  veterinary_license_expiry: z.string().optional(),
  operating_licenses: z.string().optional(),
  
  // Business Information
  tax_id: z.string().optional(),
  business_registration_number: z.string().optional(),
  brand_name: z.string().optional(),
  is_regulated: z.boolean().default(false),
  
  // Billing & Modules
  billing_cycle: z.enum(['monthly', 'annual']).default('monthly'),
  selected_modules: z.array(z.string()).min(1, 'At least one module must be selected'),
  
  // Service Booleans - Outpatient/Preventive Care
  general_consultations: z.boolean().default(false),
  preventive_care: z.boolean().default(false),
  wellness_geriatric: z.boolean().default(false),
  microchipping: z.boolean().default(false),
  client_education: z.boolean().default(false),
  
  // Diagnostics
  laboratory_testing: z.boolean().default(false),
  diagnostic_imaging: z.boolean().default(false),
  cardiology_diagnostics: z.boolean().default(false),
  
  // Surgery & Procedures
  soft_tissue_surgery: z.boolean().default(false),
  orthopedic_surgery: z.boolean().default(false),
  emergency_surgery: z.boolean().default(false),
  minimally_invasive: z.boolean().default(false),
  dental_care: z.boolean().default(false),
  
  // Pharmacy & Therapeutics
  pharmacy_services: z.boolean().default(false),
  chemotherapy_cancer: z.boolean().default(false),
  pain_management: z.boolean().default(false),
  specialized_treatments: z.boolean().default(false),
  
  // Specialty Departments
  oncology_dept: z.boolean().default(false),
  neurology_dept: z.boolean().default(false),
  dermatology_dept: z.boolean().default(false),
  ophthalmology_dept: z.boolean().default(false),
  exotic_medicine: z.boolean().default(false),
  rehabilitation_physio: z.boolean().default(false),
  
  // Inpatient & Critical Care
  emergency_critical_care: z.boolean().default(false),
  hospitalization_monitoring: z.boolean().default(false),
  isolation_wards: z.boolean().default(false),
  nursing_care: z.boolean().default(false),
  grief_counseling: z.boolean().default(false),
  
  // Support & Client Services
  boarding_daycare: z.boolean().default(false),
  grooming_services: z.boolean().default(false),
  nutritional_counseling: z.boolean().default(false)
}).refine(data => {
  // If assignSelf is false, manager fields are required
  if (!data.assignSelf) {
    return data.manager_name && data.manager_name.length > 0 && 
           data.manager_email && data.manager_email.length > 0;
  }
  return true;
}, {
  message: "Manager name and email are required when not assigning yourself",
  path: ["manager_name"]
});

// Country options
export const countryOptions = [
  { value: 'India', label: 'India' },
  { value: 'United States', label: 'United States' },
  { value: 'United Kingdom', label: 'United Kingdom' },
  { value: 'Canada', label: 'Canada' },
  { value: 'Australia', label: 'Australia' },
  { value: 'Germany', label: 'Germany' },
  { value: 'France', label: 'France' },
  { value: 'Singapore', label: 'Singapore' },
  { value: 'Japan', label: 'Japan' },
  { value: 'South Korea', label: 'South Korea' }
];

// Currency options (will be populated based on country selection)
export const currencyOptions = [
  { value: 'INR', label: 'Indian Rupee (₹)' },
  { value: 'USD', label: 'US Dollar ($)' },
  { value: 'GBP', label: 'British Pound (£)' },
  { value: 'CAD', label: 'Canadian Dollar ($)' },
  { value: 'AUD', label: 'Australian Dollar ($)' },
  { value: 'EUR', label: 'Euro (€)' },
  { value: 'SGD', label: 'Singapore Dollar ($)' },
  { value: 'JPY', label: 'Japanese Yen (¥)' },
  { value: 'KRW', label: 'South Korean Won (₩)' }
];

// Language options
export const languageOptions = [
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'Hindi' },
  { value: 'Spanish', label: 'Spanish' },
  { value: 'French', label: 'French' },
  { value: 'German', label: 'German' },
  { value: 'Japanese', label: 'Japanese' },
  { value: 'Korean', label: 'Korean' },
  { value: 'Mandarin', label: 'Mandarin Chinese' }
];

// Practice type options
export const practiceTypeOptions = [
  { value: 'small_animal', label: 'Small Animal Practice' },
  { value: 'large_animal', label: 'Large Animal Practice' },
  { value: 'exotic', label: 'Exotic Animal Practice' },
  { value: 'mixed_practice', label: 'Mixed Practice' }
];

// Medical waste type options
export const medicalWasteTypeOptions = [
  { value: 'general_medical', label: 'General Medical Waste' },
  { value: 'pathological', label: 'Pathological Waste' },
  { value: 'pharmaceutical', label: 'Pharmaceutical Waste' },
  { value: 'chemotherapy', label: 'Chemotherapy Waste' }
];

// Veterinary specialties options
export const veterinarySpecialtiesOptions = [
  { value: 'internal_medicine', label: 'Internal Medicine' },
  { value: 'surgery', label: 'Surgery' },
  { value: 'cardiology', label: 'Cardiology' },
  { value: 'dermatology', label: 'Dermatology' },
  { value: 'oncology', label: 'Oncology' },
  { value: 'neurology', label: 'Neurology' },
  { value: 'ophthalmology', label: 'Ophthalmology' },
  { value: 'orthopedics', label: 'Orthopedics' },
  { value: 'emergency_critical_care', label: 'Emergency & Critical Care' },
  { value: 'anesthesiology', label: 'Anesthesiology' },
  { value: 'radiology', label: 'Radiology' },
  { value: 'pathology', label: 'Pathology' },
  { value: 'exotic_medicine', label: 'Exotic Animal Medicine' },
  { value: 'behavior', label: 'Animal Behavior' },
  { value: 'dentistry', label: 'Veterinary Dentistry' }
];

// Billing cycle options
export const billingCycleOptions = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'annual', label: 'Annual (10% discount)' }
];

export const createHospitalEntityFormConfig = (
  moduleOptions: Array<{ value: string; label: string }> = []
): FormFactoryConfig => ({
  title: "Create Hospital Entity",
  description: "Add a new hospital to your organization with comprehensive service configuration",
  layout: "two-column",
  submitLabel: "Create Hospital",
  cancelLabel: "Cancel",
  showCancel: true,
  
  sections: [
    {
      title: "Basic Information",
      description: "Essential hospital details and contact information",
      fields: [
        {
          name: 'entity_name',
          label: 'Hospital Name',
          type: 'text',
          placeholder: 'Enter hospital name',
          required: true,
          description: 'Official name of the hospital'
        },
        {
          name: 'email',
          label: 'Primary Email',
          type: 'email',
          placeholder: 'hospital@example.com',
          required: true
        },
        {
          name: 'phone',
          label: 'Phone Number',
          type: 'text',
          placeholder: '+1 (555) 123-4567',
          required: true
        },
        {
          name: 'website',
          label: 'Website',
          type: 'text',
          placeholder: 'https://hospital.com'
        },
        {
          name: 'description',
          label: 'Description',
          type: 'textarea',
          placeholder: 'Brief description of the hospital...',
          rows: 3
        }
      ]
    },
    
    {
      title: "Address Information",
      description: "Hospital location and contact details",
      fields: [
        {
          name: 'address_line1',
          label: 'Address Line 1',
          type: 'text',
          placeholder: '123 Main Street',
          required: true
        },
        {
          name: 'address_line2',
          label: 'Address Line 2',
          type: 'text',
          placeholder: 'Suite 100'
        },
        {
          name: 'city',
          label: 'City',
          type: 'text',
          required: true
        },
        {
          name: 'state',
          label: 'State/Province',
          type: 'text',
          required: true
        },
        {
          name: 'postal_code',
          label: 'Postal Code',
          type: 'text',
          required: true
        },
        {
          name: 'country',
          label: 'Country',
          type: 'select',
          options: countryOptions,
          required: true
        },
        {
          name: 'currency',
          label: 'Currency',
          type: 'select',
          options: currencyOptions,
          required: true
        },
        {
          name: 'language',
          label: 'Primary Language',
          type: 'select',
          options: languageOptions,
          required: true
        }
      ]
    },
    
    {
      title: "Manager Assignment",
      description: "Assign a manager for this hospital",
      fields: [
        {
          name: 'assignSelf',
          label: 'Assign myself as manager',
          type: 'checkbox'
        },
        {
          name: 'manager_name',
          label: 'Manager Name',
          type: 'text',
          placeholder: 'Enter manager name',
          required: true
        },
        {
          name: 'manager_email',
          label: 'Manager Email',
          type: 'email',
          placeholder: 'manager@example.com',
          required: true
        },
        {
          name: 'emergency_contact',
          label: 'Emergency Contact',
          type: 'text',
          placeholder: 'Emergency contact number'
        }
      ]
    },
    
    {
      title: "Hospital Specifications",
      description: "Physical capacity and facility details",
      fields: [
        {
          name: 'practice_type',
          label: 'Practice Type',
          type: 'select',
          options: practiceTypeOptions,
          required: true
        },
        {
          name: 'capacity',
          label: 'Total Beds',
          type: 'number',
          placeholder: '10'
        },
        {
          name: 'treatment_rooms',
          label: 'Treatment Rooms',
          type: 'number',
          placeholder: '5'
        },
        {
          name: 'surgical_suites',
          label: 'Surgical Suites',
          type: 'number',
          placeholder: '2'
        },
        {
          name: 'medical_equipment',
          label: 'Medical Equipment',
          type: 'textarea',
          placeholder: 'List major medical equipment...',
          rows: 3
        }
      ]
    },
    
    {
      title: "Veterinary Staff",
      description: "Key veterinary personnel information",
      fields: [
        {
          name: 'chief_veterinarian_name',
          label: 'Chief Veterinarian Name',
          type: 'text',
          placeholder: 'Dr. Smith'
        },
        {
          name: 'chief_veterinarian_contact',
          label: 'Chief Veterinarian Contact',
          type: 'text',
          placeholder: 'Email or phone'
        },
        {
          name: 'veterinary_specialties',
          label: 'Veterinary Specialties',
          type: 'select',
          options: veterinarySpecialtiesOptions,
          multiple: true,
          description: 'Select all specialties available at this hospital'
        },
        {
          name: 'veterinary_license_number',
          label: 'Veterinary License Number',
          type: 'text',
          placeholder: 'VET-12345'
        },
        {
          name: 'veterinary_license_expiry',
          label: 'License Expiry Date',
          type: 'date'
        }
      ]
    },
    
    {
      title: "Compliance & Regulations",
      description: "Regulatory compliance and waste management",
      fields: [
        {
          name: 'waste_management_protocol',
          label: 'Waste Management Protocol',
          type: 'textarea',
          placeholder: 'Describe waste management procedures...',
          rows: 3
        },
        {
          name: 'medical_waste_type',
          label: 'Primary Medical Waste Type',
          type: 'select',
          options: medicalWasteTypeOptions
        },
        {
          name: 'operating_licenses',
          label: 'Operating Licenses',
          type: 'textarea',
          placeholder: 'List operating licenses and permits...',
          rows: 2
        },
        {
          name: 'tax_id',
          label: 'Tax ID / GST Number',
          type: 'text',
          placeholder: 'Tax identification number'
        },
        {
          name: 'business_registration_number',
          label: 'Business Registration Number',
          type: 'text',
          placeholder: 'Business registration ID'
        },
        {
          name: 'is_regulated',
          label: 'Subject to special regulations',
          type: 'checkbox'
        }
      ]
    },
    
    {
      title: "Outpatient & Preventive Care Services",
      description: "Configure outpatient and preventive care offerings",
      fields: [
        { name: 'general_consultations', label: 'General Consultations', type: 'checkbox' },
        { name: 'preventive_care', label: 'Preventive Care', type: 'checkbox' },
        { name: 'wellness_geriatric', label: 'Wellness & Geriatric Care', type: 'checkbox' },
        { name: 'microchipping', label: 'Microchipping Services', type: 'checkbox' },
        { name: 'client_education', label: 'Client Education Programs', type: 'checkbox' }
      ]
    },
    
    {
      title: "Diagnostic Services",
      description: "Available diagnostic and testing services",
      fields: [
        { name: 'laboratory_testing', label: 'Laboratory Testing', type: 'checkbox' },
        { name: 'diagnostic_imaging', label: 'Diagnostic Imaging (X-ray, Ultrasound)', type: 'checkbox' },
        { name: 'cardiology_diagnostics', label: 'Cardiology Diagnostics', type: 'checkbox' }
      ]
    },
    
    {
      title: "Surgery & Procedures",
      description: "Surgical capabilities and procedures offered",
      fields: [
        { name: 'soft_tissue_surgery', label: 'Soft Tissue Surgery', type: 'checkbox' },
        { name: 'orthopedic_surgery', label: 'Orthopedic Surgery', type: 'checkbox' },
        { name: 'emergency_surgery', label: 'Emergency Surgery', type: 'checkbox' },
        { name: 'minimally_invasive', label: 'Minimally Invasive Procedures', type: 'checkbox' },
        { name: 'dental_care', label: 'Dental Care & Surgery', type: 'checkbox' }
      ]
    },
    
    {
      title: "Pharmacy & Therapeutics",
      description: "Pharmaceutical and therapeutic services",
      fields: [
        { name: 'pharmacy_services', label: 'Pharmacy Services', type: 'checkbox' },
        { name: 'chemotherapy_cancer', label: 'Chemotherapy & Cancer Treatment', type: 'checkbox' },
        { name: 'pain_management', label: 'Pain Management', type: 'checkbox' },
        { name: 'specialized_treatments', label: 'Specialized Treatments', type: 'checkbox' }
      ]
    },
    
    {
      title: "Specialty Departments",
      description: "Specialized veterinary departments",
      fields: [
        { name: 'oncology_dept', label: 'Oncology Department', type: 'checkbox' },
        { name: 'neurology_dept', label: 'Neurology Department', type: 'checkbox' },
        { name: 'dermatology_dept', label: 'Dermatology Department', type: 'checkbox' },
        { name: 'ophthalmology_dept', label: 'Ophthalmology Department', type: 'checkbox' },
        { name: 'exotic_medicine', label: 'Exotic Animal Medicine', type: 'checkbox' },
        { name: 'rehabilitation_physio', label: 'Rehabilitation & Physiotherapy', type: 'checkbox' }
      ]
    },
    
    {
      title: "Inpatient & Critical Care",
      description: "Hospitalization and critical care services",
      fields: [
        { name: 'emergency_critical_care', label: 'Emergency & Critical Care', type: 'checkbox' },
        { name: 'hospitalization_monitoring', label: 'Hospitalization & Monitoring', type: 'checkbox' },
        { name: 'isolation_wards', label: 'Isolation Wards', type: 'checkbox' },
        { name: 'nursing_care', label: '24/7 Nursing Care', type: 'checkbox' },
        { name: 'grief_counseling', label: 'Grief Counseling Services', type: 'checkbox' }
      ]
    },
    
    {
      title: "Support & Client Services",
      description: "Additional client support services",
      fields: [
        { name: 'boarding_daycare', label: 'Boarding & Daycare', type: 'checkbox' },
        { name: 'grooming_services', label: 'Grooming Services', type: 'checkbox' },
        { name: 'nutritional_counseling', label: 'Nutritional Counseling', type: 'checkbox' }
      ]
    },
    
    {
      title: "Module Selection & Billing",
      description: "Choose HMS modules and billing preferences",
      fields: [
        {
          name: 'selected_modules',
          label: 'HMS Modules',
          type: 'select',
          options: moduleOptions,
          multiple: true,
          required: true,
          description: 'Select the modules you want to activate for this hospital'
        },
        {
          name: 'billing_cycle',
          label: 'Billing Cycle',
          type: 'select',
          options: billingCycleOptions,
          description: 'Annual billing includes 10% discount'
        }
      ]
    }
  ]
});