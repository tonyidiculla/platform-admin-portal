export interface FormFieldConfig {
  name: string;
  label: string;
  type: 'text' | 'email' | 'phone' | 'number' | 'textarea' | 'select' | 'date' | 'custom' | 'checkbox';
  placeholder?: string;
  required?: boolean;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
  options?: Array<{ value: string; label: string }>;
  customComponent?: React.ComponentType<any>;
  rows?: number; // for textarea
  gridColumn?: 'full' | 'half'; // layout control
  dependsOn?: string; // field dependency
  showWhen?: (values: any) => boolean; // conditional display
  defaultValue?: any; // default value for the field
}

export interface FormSectionConfig {
  title: string;
  icon?: React.ComponentType<any>;
  fields: FormFieldConfig[];
  collapsible?: boolean;
  defaultOpen?: boolean;
  customContent?: React.ReactNode; // Allow custom content in sections
}

export interface FormConfig {
  title: string;
  description: string;
  sections: FormSectionConfig[];
  submitButtonText?: string;
  cancelButtonText?: string;
  maxWidth?: string;
  onSubmit: (data: any) => Promise<void>;
  onCancel?: () => void;
  defaultValues?: Record<string, any>;
  getBreedsBySpecies?: (species: string) => Array<{ value: string; label: string }>;
}

export interface UnifiedFormModalProps {
  config: FormConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
  loading?: boolean;
}