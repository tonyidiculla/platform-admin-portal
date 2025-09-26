import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';

export interface FormFieldOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface FormFieldProps {
  name: string;
  label?: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'date' | 'time' | 'datetime-local';
  placeholder?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  options?: FormFieldOption[];
  rows?: number;
  min?: number;
  max?: number;
  step?: number;
  
  // Form integration props
  value?: any;
  error?: string;
  touched?: boolean;
  onChange?: (value: any) => void;
  onBlur?: () => void;
}

/**
 * Unified form field component that eliminates redundant field patterns
 * Replaces 340+ manual e.target.value handlers and value bindings
 */
const FormField: React.FC<FormFieldProps> = ({
  name,
  label,
  type = 'text',
  placeholder,
  description,
  required = false,
  disabled = false,
  className,
  options = [],
  rows = 3,
  min,
  max,
  step,
  value = '',
  error,
  touched,
  onChange,
  onBlur,
  ...props
}) => {
  const hasError = touched && error;
  const fieldId = `field-${name}`;

  const handleChange = (newValue: any) => {
    onChange?.(newValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    let newValue: any = e.target.value;
    
    if (type === 'number') {
      newValue = e.target.value === '' ? '' : parseFloat(e.target.value) || 0;
    } else if (type === 'checkbox') {
      newValue = (e.target as HTMLInputElement).checked;
    }
    
    handleChange(newValue);
  };

  const renderField = () => {
    switch (type) {
      case 'textarea':
        return (
          <Textarea
            id={fieldId}
            name={name}
            value={value}
            placeholder={placeholder}
            onChange={handleInputChange}
            onBlur={onBlur}
            disabled={disabled}
            rows={rows}
            className={cn(hasError && 'border-destructive')}
            {...props}
          />
        );

      case 'select':
        return (
          <Select value={value?.toString()} onValueChange={handleChange} disabled={disabled}>
            <SelectTrigger className={cn(hasError && 'border-destructive')}>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem 
                  key={option.value} 
                  value={option.value.toString()}
                  disabled={option.disabled}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'checkbox':
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              id={fieldId}
              name={name}
              checked={value || false}
              onCheckedChange={handleChange}
              onBlur={onBlur}
              disabled={disabled}
              className={cn(hasError && 'border-destructive')}
            />
            {label && (
              <Label 
                htmlFor={fieldId}
                className={cn("text-sm font-medium", required && "after:content-['*'] after:text-destructive")}
              >
                {label}
              </Label>
            )}
          </div>
        );

      case 'radio':
        return (
          <RadioGroup value={value?.toString()} onValueChange={handleChange} disabled={disabled}>
            {options.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <RadioGroupItem 
                  value={option.value.toString()} 
                  id={`${fieldId}-${option.value}`}
                  disabled={option.disabled}
                />
                <Label htmlFor={`${fieldId}-${option.value}`}>{option.label}</Label>
              </div>
            ))}
          </RadioGroup>
        );

      default:
        return (
          <Input
            id={fieldId}
            name={name}
            type={type}
            value={value}
            placeholder={placeholder}
            onChange={handleInputChange}
            onBlur={onBlur}
            disabled={disabled}
            min={min}
            max={max}
            step={step}
            className={cn(hasError && 'border-destructive')}
            {...props}
          />
        );
    }
  };

  // For checkbox, label is rendered inline
  if (type === 'checkbox') {
    return (
      <div className={cn("space-y-2", className)}>
        {renderField()}
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
        {hasError && (
          <p className="text-sm text-destructive">{error}</p>
        )}
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label 
          htmlFor={fieldId}
          className={cn("text-sm font-medium", required && "after:content-['*'] after:text-destructive")}
        >
          {label}
        </Label>
      )}
      {renderField()}
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {hasError && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
};

export default FormField;