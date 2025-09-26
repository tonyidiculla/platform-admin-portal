import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FormBuilder, FormBuilderField } from './FormBuilder';
import { FormConfig } from '@/hooks/useFormData';

export interface FormModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  fields: FormBuilderField[];
  initialData?: Record<string, any>;
  validationConfig?: FormConfig;
  onSubmit: (data: Record<string, any>) => Promise<void> | void;
  
  // Form configuration
  columns?: 1 | 2 | 3 | 4;
  submitLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  
  // Modal configuration  
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl";
}

/**
 * Modal wrapper for FormBuilder that eliminates modal form redundancy
 * Replaces 20+ modal form components with manual Dialog + form patterns
 */
export const FormModal: React.FC<FormModalProps> = ({
  isOpen,
  onOpenChange,
  title,
  description,
  fields,
  initialData = {},
  validationConfig = {},
  onSubmit,
  columns = 1,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  loading = false,
  maxWidth = "lg"
}) => {
  const handleSubmit = async (data: Record<string, any>) => {
    await onSubmit(data);
    onOpenChange(false);
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  const maxWidthClasses = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md", 
    lg: "sm:max-w-lg",
    xl: "sm:max-w-xl",
    "2xl": "sm:max-w-2xl",
    "3xl": "sm:max-w-3xl",
    "4xl": "sm:max-w-4xl",
    "5xl": "sm:max-w-5xl",
    "6xl": "sm:max-w-6xl",
    "7xl": "sm:max-w-7xl"
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className={maxWidthClasses[maxWidth]}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>{description}</DialogDescription>
          )}
        </DialogHeader>
        
        <FormBuilder
          fields={fields}
          initialData={initialData}
          validationConfig={validationConfig}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          columns={columns}
          submitLabel={submitLabel}
          cancelLabel={cancelLabel}
          loading={loading}
          className="pt-4"
        />
      </DialogContent>
    </Dialog>
  );
};

export default FormModal;