import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

// Field Types
export type FieldType = 
  | 'text' 
  | 'email' 
  | 'password' 
  | 'number' 
  | 'textarea' 
  | 'select' 
  | 'checkbox' 
  | 'switch' 
  | 'radio' 
  | 'date' 
  | 'file'
  | 'color'
  | 'hidden';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormFieldConfig {
  name: string;
  label?: string;
  type: FieldType;
  placeholder?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  options?: SelectOption[]; // For select, radio
  validation?: z.ZodSchema<any>;
  defaultValue?: any;
  className?: string;
  rows?: number; // For textarea
  accept?: string; // For file input
  multiple?: boolean; // For file input or select
  dependencies?: string[]; // Fields that affect this field's visibility/options
}

export interface FormSection {
  title?: string;
  description?: string;
  fields: FormFieldConfig[];
  className?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

export interface FormFactoryConfig {
  title?: string;
  description?: string;
  sections: FormSection[];
  submitLabel?: string;
  cancelLabel?: string;
  showCancel?: boolean;
  layout?: 'single' | 'two-column' | 'grid';
  className?: string;
}

interface FormFactoryProps {
  config: FormFactoryConfig;
  onSubmit: (data: any) => void | Promise<void>;
  onCancel?: () => void;
  defaultValues?: Record<string, any>;
  loading?: boolean;
  className?: string;
}

const FormFactory: React.FC<FormFactoryProps> = ({
  config,
  onSubmit,
  onCancel,
  defaultValues = {},
  loading = false,
  className = ""
}) => {
  // Build validation schema from field configs
  const buildValidationSchema = () => {
    const schemaFields: Record<string, z.ZodSchema<any>> = {};
    
    config.sections.forEach(section => {
      section.fields.forEach(field => {
        if (field.validation) {
          schemaFields[field.name] = field.validation;
        } else {
          // Default validation based on field type
          let fieldSchema: z.ZodSchema<any> = z.any();
          
          switch (field.type) {
            case 'email':
              fieldSchema = z.string().email('Invalid email address');
              break;
            case 'number':
              fieldSchema = z.number();
              break;
            case 'text':
            case 'password':
            case 'textarea':
              fieldSchema = z.string();
              break;
            case 'checkbox':
            case 'switch':
              fieldSchema = z.boolean();
              break;
            case 'date':
              fieldSchema = z.date();
              break;
            default:
              fieldSchema = z.any();
          }
          
          if (field.required) {
            if (field.type === 'text' || field.type === 'email' || field.type === 'password' || field.type === 'textarea') {
              fieldSchema = (fieldSchema as z.ZodString).min(1, `${field.label || field.name} is required`);
            }
          } else {
            fieldSchema = fieldSchema.optional();
          }
          
          schemaFields[field.name] = fieldSchema;
        }
      });
    });
    
    return z.object(schemaFields);
  };

  const schema = buildValidationSchema();
  
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      ...config.sections.reduce((acc, section) => {
        section.fields.forEach(field => {
          if (field.defaultValue !== undefined) {
            acc[field.name] = field.defaultValue;
          }
        });
        return acc;
      }, {} as Record<string, any>),
      ...defaultValues
    }
  });

  const handleSubmit = async (data: any) => {
    // Prevent duplicate submissions
    if (loading) return;
    
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const renderField = (field: FormFieldConfig) => {
    return (
      <FormField
        key={field.name}
        control={form.control}
        name={field.name}
        render={({ field: formField }) => (
          <FormItem className={field.className}>
            {field.label && field.type !== 'checkbox' && field.type !== 'switch' && (
              <FormLabel>{field.label}</FormLabel>
            )}
            <FormControl>
              {(() => {
                switch (field.type) {
                  case 'text':
                  case 'email':
                  case 'password':
                  case 'number':
                    return (
                      <Input
                        type={field.type}
                        placeholder={field.placeholder}
                        disabled={field.disabled || loading}
                        {...formField}
                        value={formField.value || ''}
                      />
                    );
                    
                  case 'textarea':
                    return (
                      <Textarea
                        placeholder={field.placeholder}
                        disabled={field.disabled || loading}
                        rows={field.rows || 3}
                        {...formField}
                        value={formField.value || ''}
                      />
                    );
                    
                  case 'select':
                    return (
                      <Select
                        onValueChange={formField.onChange}
                        value={formField.value}
                        disabled={field.disabled || loading}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={field.placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                          {field.options?.map((option) => (
                            <SelectItem 
                              key={option.value} 
                              value={option.value}
                              disabled={option.disabled}
                            >
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    );
                    
                  case 'checkbox':
                    // Handle multi-select checkbox group if options are provided
                    if (field.options && field.options.length > 0) {
                      return (
                        <div className="space-y-3">
                          {field.options.map((option) => (
                            <div key={option.value} className="flex items-center space-x-2">
                              <Checkbox
                                checked={Array.isArray(formField.value) ? formField.value.includes(option.value) : false}
                                onCheckedChange={(checked) => {
                                  const currentValue = Array.isArray(formField.value) ? formField.value : [];
                                  if (checked) {
                                    formField.onChange([...currentValue, option.value]);
                                  } else {
                                    formField.onChange(currentValue.filter((v: string) => v !== option.value));
                                  }
                                }}
                                disabled={field.disabled || loading || option.disabled}
                              />
                              <FormLabel className="text-sm font-normal cursor-pointer">
                                {option.label}
                              </FormLabel>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    // Handle single checkbox
                    return (
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          checked={formField.value}
                          onCheckedChange={formField.onChange}
                          disabled={field.disabled || loading}
                        />
                        {field.label && <FormLabel>{field.label}</FormLabel>}
                      </div>
                    );
                    
                  case 'switch':
                    return (
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={formField.value}
                          onCheckedChange={formField.onChange}
                          disabled={field.disabled || loading}
                        />
                        {field.label && <FormLabel>{field.label}</FormLabel>}
                      </div>
                    );
                    
                  case 'radio':
                    return (
                      <RadioGroup
                        value={formField.value}
                        onValueChange={formField.onChange}
                        disabled={field.disabled || loading}
                      >
                        {field.options?.map((option) => (
                          <div key={option.value} className="flex items-center space-x-2">
                            <RadioGroupItem value={option.value} disabled={option.disabled} />
                            <FormLabel>{option.label}</FormLabel>
                          </div>
                        ))}
                      </RadioGroup>
                    );
                    
                  case 'date':
                    return (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "justify-start text-left font-normal",
                              !formField.value && "text-muted-foreground"
                            )}
                            disabled={field.disabled || loading}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formField.value ? format(formField.value, "PPP") : field.placeholder || "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formField.value}
                            onSelect={formField.onChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    );
                    
                  case 'file':
                    return (
                      <Input
                        type="file"
                        accept={field.accept}
                        multiple={field.multiple}
                        disabled={field.disabled || loading}
                        onChange={(e) => {
                          const files = e.target.files;
                          formField.onChange(field.multiple ? files : files?.[0]);
                        }}
                      />
                    );
                    
                  case 'color':
                    return (
                      <div className="flex items-center space-x-2">
                        <Input
                          type="color"
                          className="w-12 h-10 p-1 border rounded cursor-pointer"
                          disabled={field.disabled || loading}
                          {...formField}
                        />
                        <Input
                          type="text"
                          placeholder={field.placeholder || "#000000"}
                          disabled={field.disabled || loading}
                          className="flex-1"
                          {...formField}
                        />
                      </div>
                    );
                    
                  case 'hidden':
                    return (
                      <Input
                        type="hidden"
                        {...formField}
                      />
                    );
                    
                  default:
                    return (
                      <Input
                        placeholder={field.placeholder}
                        disabled={field.disabled || loading}
                        {...formField}
                        value={formField.value || ''}
                      />
                    );
                }
              })()}
            </FormControl>
            {field.description && (
              <FormDescription>{field.description}</FormDescription>
            )}
            <FormMessage />
          </FormItem>
        )}
      />
    );
  };

  const getLayoutClasses = () => {
    switch (config.layout) {
      case 'two-column':
        return 'grid grid-cols-1 md:grid-cols-2 gap-4';
      case 'grid':
        return 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4';
      default:
        return 'space-y-4';
    }
  };

  return (
    <div className={className}>
      {config.title && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold">{config.title}</h2>
          {config.description && (
            <p className="text-sm text-muted-foreground mt-1">{config.description}</p>
          )}
        </div>
      )}
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {config.sections.map((section, sectionIndex) => (
            <div key={sectionIndex}>
              {section.title && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{section.title}</CardTitle>
                    {section.description && (
                      <CardDescription>{section.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className={getLayoutClasses()}>
                      {section.fields.map(renderField)}
                    </div>
                  </CardContent>
                </Card>
              )}
              {!section.title && (
                <div className={getLayoutClasses()}>
                  {section.fields.map(renderField)}
                </div>
              )}
            </div>
          ))}
          
          <div className="flex justify-end gap-2 pt-4">
            {config.showCancel && onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
              >
                {config.cancelLabel || 'Cancel'}
              </Button>
            )}
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {config.submitLabel || 'Submit'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default FormFactory;