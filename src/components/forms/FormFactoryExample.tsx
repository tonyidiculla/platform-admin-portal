import React, { useState } from 'react';
import FormFactory, { FormFactoryConfig } from './FormFactory';
import * as z from 'zod';
import { toast } from 'sonner';

// Example form configuration for Employee creation
const employeeFormConfig: FormFactoryConfig = {
  title: 'Employee Information',
  description: 'Add a new employee to the system',
  layout: 'two-column',
  submitLabel: 'Create Employee',
  cancelLabel: 'Cancel',
  showCancel: true,
  sections: [
    {
      title: 'Personal Information',
      description: 'Basic employee details',
      fields: [
        {
          name: 'first_name',
          label: 'First Name',
          type: 'text',
          placeholder: 'Enter first name',
          required: true,
          validation: z.string().min(1, 'First name is required')
        },
        {
          name: 'last_name',
          label: 'Last Name',
          type: 'text',
          placeholder: 'Enter last name',
          required: true,
          validation: z.string().min(1, 'Last name is required')
        },
        {
          name: 'email',
          label: 'Email',
          type: 'email',
          placeholder: 'Enter email address',
          required: true,
          validation: z.string().email('Invalid email address')
        },
        {
          name: 'phone',
          label: 'Phone Number',
          type: 'text',
          placeholder: 'Enter phone number',
          validation: z.string().optional()
        },
        {
          name: 'date_of_birth',
          label: 'Date of Birth',
          type: 'date',
          placeholder: 'Select date of birth'
        },
        {
          name: 'gender',
          label: 'Gender',
          type: 'select',
          placeholder: 'Select gender',
          options: [
            { value: 'male', label: 'Male' },
            { value: 'female', label: 'Female' },
            { value: 'other', label: 'Other' }
          ]
        }
      ]
    },
    {
      title: 'Employment Details',
      description: 'Job-related information',
      fields: [
        {
          name: 'employee_id',
          label: 'Employee ID',
          type: 'text',
          placeholder: 'Enter employee ID',
          required: true,
          validation: z.string().min(1, 'Employee ID is required')
        },
        {
          name: 'department',
          label: 'Department',
          type: 'select',
          placeholder: 'Select department',
          required: true,
          options: [
            { value: 'emergency', label: 'Emergency' },
            { value: 'surgery', label: 'Surgery' },
            { value: 'pharmacy', label: 'Pharmacy' },
            { value: 'lab', label: 'Laboratory' },
            { value: 'radiology', label: 'Radiology' },
            { value: 'administration', label: 'Administration' }
          ]
        },
        {
          name: 'position',
          label: 'Position',
          type: 'text',
          placeholder: 'Enter position',
          required: true
        },
        {
          name: 'employment_type',
          label: 'Employment Type',
          type: 'radio',
          required: true,
          options: [
            { value: 'full_time', label: 'Full Time' },
            { value: 'part_time', label: 'Part Time' },
            { value: 'contract', label: 'Contract' },
            { value: 'temporary', label: 'Temporary' }
          ]
        },
        {
          name: 'hire_date',
          label: 'Hire Date',
          type: 'date',
          placeholder: 'Select hire date',
          required: true,
          defaultValue: new Date()
        },
        {
          name: 'salary',
          label: 'Salary',
          type: 'number',
          placeholder: 'Enter salary amount',
          validation: z.number().min(0, 'Salary must be positive')
        }
      ]
    },
    {
      title: 'System Access',
      description: 'User account and permissions',
      fields: [
        {
          name: 'is_active',
          label: 'Active Employee',
          type: 'switch',
          description: 'Enable or disable employee account',
          defaultValue: true
        },
        {
          name: 'system_role',
          label: 'System Role',
          type: 'select',
          placeholder: 'Select system role',
          options: [
            { value: 'admin', label: 'Administrator' },
            { value: 'doctor', label: 'Doctor' },
            { value: 'nurse', label: 'Nurse' },
            { value: 'pharmacist', label: 'Pharmacist' },
            { value: 'technician', label: 'Technician' },
            { value: 'staff', label: 'General Staff' }
          ]
        },
        {
          name: 'send_welcome_email',
          label: 'Send Welcome Email',
          type: 'checkbox',
          description: 'Send account setup instructions to employee',
          defaultValue: true
        },
        {
          name: 'notes',
          label: 'Additional Notes',
          type: 'textarea',
          placeholder: 'Enter any additional notes...',
          rows: 3
        }
      ]
    }
  ]
};

// Example simple contact form
const contactFormConfig: FormFactoryConfig = {
  title: 'Contact Us',
  description: 'Send us a message and we\'ll get back to you',
  layout: 'single',
  submitLabel: 'Send Message',
  sections: [
    {
      fields: [
        {
          name: 'name',
          label: 'Your Name',
          type: 'text',
          placeholder: 'Enter your full name',
          required: true
        },
        {
          name: 'email',
          label: 'Email Address',
          type: 'email',
          placeholder: 'Enter your email',
          required: true
        },
        {
          name: 'subject',
          label: 'Subject',
          type: 'text',
          placeholder: 'What is this about?',
          required: true
        },
        {
          name: 'message',
          label: 'Message',
          type: 'textarea',
          placeholder: 'Enter your message...',
          required: true,
          rows: 5
        },
        {
          name: 'priority',
          label: 'Priority Level',
          type: 'select',
          placeholder: 'Select priority',
          options: [
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
            { value: 'urgent', label: 'Urgent' }
          ],
          defaultValue: 'medium'
        }
      ]
    }
  ]
};

const FormFactoryExample: React.FC = () => {
  const [activeForm, setActiveForm] = useState<'employee' | 'contact'>('employee');
  const [loading, setLoading] = useState(false);

  const handleEmployeeSubmit = async (data: any) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Employee data:', data);
      toast.success('Employee created successfully!');
    } catch (error) {
      toast.error('Failed to create employee');
    } finally {
      setLoading(false);
    }
  };

  const handleContactSubmit = async (data: any) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('Contact data:', data);
      toast.success('Message sent successfully!');
    } catch (error) {
      toast.error('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    toast.info('Form cancelled');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-bold">FormFactory Examples</h1>
        <p className="text-muted-foreground">
          Demonstrating different form configurations and layouts
        </p>
        
        <div className="flex justify-center gap-2">
          <button
            onClick={() => setActiveForm('employee')}
            className={`px-4 py-2 rounded-lg ${
              activeForm === 'employee' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-secondary text-secondary-foreground'
            }`}
          >
            Employee Form
          </button>
          <button
            onClick={() => setActiveForm('contact')}
            className={`px-4 py-2 rounded-lg ${
              activeForm === 'contact' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-secondary text-secondary-foreground'
            }`}
          >
            Contact Form
          </button>
        </div>
      </div>

      {activeForm === 'employee' && (
        <FormFactory
          config={employeeFormConfig}
          onSubmit={handleEmployeeSubmit}
          onCancel={handleCancel}
          loading={loading}
          className="bg-background border rounded-lg p-6"
        />
      )}

      {activeForm === 'contact' && (
        <FormFactory
          config={contactFormConfig}
          onSubmit={handleContactSubmit}
          loading={loading}
          className="bg-background border rounded-lg p-6"
        />
      )}
    </div>
  );
};

export default FormFactoryExample;