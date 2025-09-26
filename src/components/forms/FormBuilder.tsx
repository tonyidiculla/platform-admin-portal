import React from 'react';
import { Button } from '@/components/ui/button';
import FormField, { FormFieldProps } from './FormFieldNew';
import { useFormData, FormConfig } from '@/hooks/useFormData';
import { cn } from '@/lib/utils';

export interface FormBuilderField extends Omit<FormFieldProps, 'value' | 'error' | 'touched' | 'onChange' | 'onBlur'> {
  name: string;
  gridColumn?: string; // CSS grid-column value for layout
}

export interface FormBuilderProps {
  fields: FormBuilderField[];
  initialData?: Record<string, any>;
  validationConfig?: FormConfig;
  onSubmit?: (data: Record<string, any>) => Promise<void> | void;
  onCancel?: () => void;
  
  // Layout options
  columns?: 1 | 2 | 3 | 4;
  spacing?: 'sm' | 'md' | 'lg';
  
  // Form actions
  submitLabel?: string;
  cancelLabel?: string;
  showCancel?: boolean;
  loading?: boolean;
  
  // Styling
  className?: string;
  fieldsClassName?: string;
  actionsClassName?: string;
}

/**
 * Dynamic form builder that eliminates the need for manual form creation
 * Replaces repetitive form structures across 17+ components
 */
export const FormBuilder: React.FC<FormBuilderProps> = ({
  fields,
  initialData = {},
  validationConfig = {},
  onSubmit,
  onCancel,
  columns = 1,
  spacing = 'md',
  submitLabel = 'Submit',
  cancelLabel = 'Cancel',
  showCancel = true,
  loading = false,
  className,
  fieldsClassName,
  actionsClassName,
}) => {
  const {
    formData,
    errors,
    touched,
    isValid,
    isSubmitting,
    getFieldProps,
    handleSubmit,
    reset
  } = useFormData({
    initialData,
    validationConfig,
    onSubmit
  });

  const spacingClasses = {
    sm: 'gap-3',
    md: 'gap-4',
    lg: 'gap-6'
  };

  const gridClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSubmit();
  };

  const handleCancel = () => {
    reset();
    onCancel?.();
  };

  return (
    <form onSubmit={handleFormSubmit} className={cn("space-y-6", className)}>
      <div 
        className={cn(
          "grid",
          gridClasses[columns],
          spacingClasses[spacing],
          fieldsClassName
        )}
      >
        {fields.map((field) => {
          const fieldProps = getFieldProps(field.name);
          
          return (
            <div 
              key={field.name}
              style={{ gridColumn: field.gridColumn }}
              className={field.gridColumn ? undefined : 'col-span-1'}
            >
              <FormField
                {...field}
                value={fieldProps.value}
                error={fieldProps.error}
                touched={fieldProps.touched}
                onChange={fieldProps.onChange}
                onBlur={fieldProps.onBlur}
              />
            </div>
          );
        })}
      </div>

      <div className={cn("flex justify-end space-x-3", actionsClassName)}>
        {showCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isSubmitting || loading}
          >
            {cancelLabel}
          </Button>
        )}
        <Button
          type="submit"
          disabled={!isValid || isSubmitting || loading}
          className={isSubmitting || loading ? "opacity-50" : ""}
        >
          {isSubmitting || loading ? "Submitting..." : submitLabel}
        </Button>
      </div>
    </form>
  );
};

// Utility function to quickly create form configs
export const createFormConfig = (fields: FormBuilderField[]): FormBuilderField[] => fields;

// Pre-built field generators for common patterns
export const formFieldGenerators = {
  // Text fields
  textField: (name: string, label: string, required = false): FormBuilderField => ({
    name,
    label,
    type: 'text',
    required,
    placeholder: `Enter ${label.toLowerCase()}`
  }),

  emailField: (name: string = 'email', label: string = 'Email', required = true): FormBuilderField => ({
    name,
    label,
    type: 'email',
    required,
    placeholder: 'Enter email address'
  }),

  numberField: (name: string, label: string, min?: number, max?: number, required = false): FormBuilderField => ({
    name,
    label,
    type: 'number',
    required,
    min,
    max,
    placeholder: `Enter ${label.toLowerCase()}`
  }),

  selectField: (name: string, label: string, options: { label: string; value: string | number }[], required = false): FormBuilderField => ({
    name,
    label,
    type: 'select',
    required,
    options,
    placeholder: `Select ${label.toLowerCase()}`
  }),

  textareaField: (name: string, label: string, rows = 3, required = false): FormBuilderField => ({
    name,
    label,
    type: 'textarea',
    required,
    rows,
    placeholder: `Enter ${label.toLowerCase()}`
  }),

  checkboxField: (name: string, label: string): FormBuilderField => ({
    name,
    label,
    type: 'checkbox'
  }),

  dateField: (name: string, label: string, required = false): FormBuilderField => ({
    name,
    label,
    type: 'date',
    required
  })
};

export default FormBuilder;