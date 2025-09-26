import React from 'react';
import { ModalFactory, ModalConfig } from '@/components/layouts/ModalFactory';
import FormFactory, { FormFactoryConfig } from './FormFactory';

interface FormModalFactoryProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  formConfig: FormFactoryConfig & { 
    onSubmit?: (data: any) => boolean | Promise<boolean>;
    initialData?: Record<string, any>;
  };
  loading?: boolean;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl";
}

export const FormModalFactory: React.FC<FormModalFactoryProps> = ({
  isOpen,
  onOpenChange,
  formConfig,
  loading = false,
  maxWidth = "2xl"
}) => {
  const modalConfig: ModalConfig = {
    type: "create",
    title: formConfig.title || "Form",
    description: formConfig.description,
    content: (
      <FormFactory
        config={formConfig}
        onSubmit={async (data) => {
          if (formConfig.onSubmit) {
            const result = await formConfig.onSubmit(data);
            if (result !== false) {
              onOpenChange(false);
            }
          }
        }}
        defaultValues={formConfig.initialData}
        loading={loading}
        onCancel={() => onOpenChange(false)}
      />
    ),
    maxWidth,
    showCloseButton: true,
    loading
  };

  return (
    <ModalFactory
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      config={modalConfig}
    />
  );
};

// Helper function to create form modal configurations
export const createFormModalConfig = (
  formConfig: FormFactoryConfig,
  loading = false,
  maxWidth: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl" = "2xl"
): ModalConfig => ({
  type: "create",
  title: formConfig.title || "Form",
  description: formConfig.description,
  content: (
    <FormFactory
      config={formConfig}
      onSubmit={async () => {}} // This will be overridden
      loading={loading}
    />
  ),
  maxWidth,
  showCloseButton: true,
  loading
});

export default FormModalFactory;