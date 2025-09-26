import React from "react";
import { UseFormRegister, FieldErrors, Control } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { FormFieldConfig } from "./types";

interface FormFieldProps {
  config: FormFieldConfig;
  register: UseFormRegister<any>;
  errors: FieldErrors;
  control: Control<any>;
  value?: any;
  onChange?: (value: any) => void;
  watch?: (name?: string) => any;
  allFormValues?: any;
}

const FormField: React.FC<FormFieldProps> = ({ 
  config, 
  register, 
  errors, 
  control, 
  value, 
  onChange,
  watch,
  allFormValues
}) => {
  const error = errors[config.name];
  const fieldValue = watch ? watch(config.name) : value;

  // Check if field should be shown based on dependencies  
  if (config.showWhen && allFormValues) {
    if (!config.showWhen(allFormValues)) {
      return null;
    }
  }

  const renderField = () => {
    switch (config.type) {
      case 'textarea':
        return (
          <Textarea
            id={config.name}
            placeholder={config.placeholder}
            rows={config.rows || 3}
            {...register(config.name, {
              required: config.required ? `${config.label} is required` : false,
              ...(config.validation && {
                minLength: config.validation.min ? { value: config.validation.min, message: config.validation.message || `Minimum ${config.validation.min} characters` } : undefined,
                maxLength: config.validation.max ? { value: config.validation.max, message: config.validation.message || `Maximum ${config.validation.max} characters` } : undefined,
                pattern: config.validation.pattern ? { value: new RegExp(config.validation.pattern), message: config.validation.message || 'Invalid format' } : undefined
              })
            })}
          />
        );

      case 'select':
        return (
          <Select
            value={fieldValue}
            onValueChange={(value) => {
              if (onChange) onChange(value);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder={config.placeholder || `Select ${config.label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {config.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'date':
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !fieldValue && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {fieldValue ? format(new Date(fieldValue), "PPP") : <span>{config.placeholder || "Pick a date"}</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={fieldValue ? new Date(fieldValue) : undefined}
                onSelect={(date) => {
                  if (onChange && date) {
                    onChange(date.toISOString().split('T')[0]);
                  }
                }}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
        );

      case 'custom':
        if (config.customComponent) {
          const CustomComponent = config.customComponent;
          return <CustomComponent value={fieldValue} onChange={onChange} {...config} />;
        }
        return null;

      case 'number':
        return (
          <Input
            id={config.name}
            type="number"
            placeholder={config.placeholder}
            {...register(config.name, {
              required: config.required ? `${config.label} is required` : false,
              valueAsNumber: true,
              ...(config.validation && {
                min: config.validation.min ? { value: config.validation.min, message: config.validation.message || `Minimum value is ${config.validation.min}` } : undefined,
                max: config.validation.max ? { value: config.validation.max, message: config.validation.message || `Maximum value is ${config.validation.max}` } : undefined
              })
            })}
          />
        );

      case 'email':
        return (
          <Input
            id={config.name}
            type="email"
            placeholder={config.placeholder}
            {...register(config.name, {
              required: config.required ? `${config.label} is required` : false,
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Invalid email address"
              }
            })}
          />
        );

      case 'phone':
        return (
          <Input
            id={config.name}
            type="tel"
            placeholder={config.placeholder}
            {...register(config.name, {
              required: config.required ? `${config.label} is required` : false,
              ...(config.validation && {
                pattern: config.validation.pattern ? { value: new RegExp(config.validation.pattern), message: config.validation.message || 'Invalid phone format' } : undefined
              })
            })}
          />
        );

      default:
        return (
          <Input
            id={config.name}
            type="text"
            placeholder={config.placeholder}
            {...register(config.name, {
              required: config.required ? `${config.label} is required` : false,
              ...(config.validation && {
                minLength: config.validation.min ? { value: config.validation.min, message: config.validation.message || `Minimum ${config.validation.min} characters` } : undefined,
                maxLength: config.validation.max ? { value: config.validation.max, message: config.validation.message || `Maximum ${config.validation.max} characters` } : undefined,
                pattern: config.validation.pattern ? { value: new RegExp(config.validation.pattern), message: config.validation.message || 'Invalid format' } : undefined
              })
            })}
          />
        );
    }
  };

  return (
    <div className={cn(
      "space-y-2",
      config.gridColumn === 'full' ? "col-span-full" : "col-span-1"
    )}>
      <Label htmlFor={config.name}>
        {config.label}
        {config.required && <span className="text-destructive ml-1">*</span>}
      </Label>
      {renderField()}
      {error && (
        <p className="text-sm text-destructive">
          {error.message?.toString() || `${config.label} is required`}
        </p>
      )}
    </div>
  );
};

export default FormField;