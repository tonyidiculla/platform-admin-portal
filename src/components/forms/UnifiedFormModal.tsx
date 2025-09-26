import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import FormField from "./FormField";
import { UnifiedFormModalProps, FormSectionConfig } from "./types";
import { BreedOption } from "@/hooks/useFormSpeciesData";

const UnifiedFormModal: React.FC<UnifiedFormModalProps> = ({
  config,
  open,
  onOpenChange,
  trigger,
  loading = false
}) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    config.sections.forEach((section, index) => {
      initial[section.title] = section.defaultOpen !== false;
    });
    return initial;
  });

  const { register, handleSubmit, formState: { errors }, control, watch, setValue, reset } = useForm({
    defaultValues: config.defaultValues || {}
  });

  const toggleSection = (sectionTitle: string) => {
    setOpenSections(prev => ({
      ...prev,
      [sectionTitle]: !prev[sectionTitle]
    }));
  };

  const onSubmit = async (data: any) => {
    try {
      await config.onSubmit(data);
      reset();
      onOpenChange(false);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleCancel = () => {
    reset();
    onOpenChange(false);
    if (config.onCancel) {
      config.onCancel();
    }
  };

  const renderSection = (section: FormSectionConfig, sectionIndex: number) => {
    const isOpen = openSections[section.title];
    const IconComponent = section.icon;

    if (section.collapsible === false) {
      return (
        <Card key={section.title}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              {IconComponent && <IconComponent className="h-5 w-5" />}
              {section.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {section.customContent && (
                <div>{section.customContent}</div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.fields.map((field) => {
                  // Handle dynamic breed options based on selected species
                  let dynamicField = { ...field };
                  if (field.name === 'breed' && field.dependsOn === 'species') {
                    const selectedSpecies = watch('species');
                    if (selectedSpecies && config.getBreedsBySpecies) {
                      const breedOptions = config.getBreedsBySpecies(selectedSpecies);
                      dynamicField = { 
                        ...field, 
                        options: breedOptions.length > 0 ? breedOptions : [{ value: 'other', label: 'Other (please specify in notes)' }]
                      };
                    }
                  }
                  
                  return (
                    <FormField
                      key={field.name}
                      config={dynamicField}
                      register={register}
                      errors={errors}
                      control={control}
                      value={watch(field.name)}
                      onChange={(value) => setValue(field.name, value)}
                      watch={watch}
                      allFormValues={watch()}
                    />
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card key={section.title}>
        <Collapsible open={isOpen} onOpenChange={() => toggleSection(section.title)}>
          <CollapsibleTrigger className="w-full">
            <CardHeader className="hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  {IconComponent && <IconComponent className="h-5 w-5" />}
                  {section.title}
                </div>
                <ChevronDown className={cn(
                  "h-4 w-4 transition-transform",
                  isOpen && "rotate-180"
                )} />
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0">
              <div className="space-y-4">
                {section.customContent && (
                  <div>{section.customContent}</div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {section.fields.map((field) => {
                    // Handle dynamic breed options based on selected species
                    let dynamicField = { ...field };
                    if (field.name === 'breed' && field.dependsOn === 'species') {
                      const selectedSpecies = watch('species');
                      if (selectedSpecies && config.getBreedsBySpecies) {
                        const breedOptions = config.getBreedsBySpecies(selectedSpecies);
                        dynamicField = { 
                          ...field, 
                          options: breedOptions.length > 0 ? breedOptions : [{ value: 'other', label: 'Other (please specify in notes)' }]
                        };
                      }
                    }
                    
                    return (
                      <FormField
                        key={field.name}
                        config={dynamicField}
                        register={register}
                        errors={errors}
                        control={control}
                        value={watch(field.name)}
                        onChange={(value) => setValue(field.name, value)}
                        watch={watch}
                        allFormValues={watch()}
                      />
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && (
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
      )}
      <DialogContent className={cn(
        "max-h-[90vh] overflow-y-auto",
        config.maxWidth || "max-w-4xl"
      )}>
        <DialogHeader>
          <DialogTitle>{config.title}</DialogTitle>
          <DialogDescription>
            {config.description}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {config.sections.map((section, index) => (
            <div key={section.title}>
              {renderSection(section, index)}
              {index < config.sections.length - 1 && <Separator />}
            </div>
          ))}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={loading}
            >
              {config.cancelButtonText || "Cancel"}
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Processing..." : (config.submitButtonText || "Submit")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UnifiedFormModal;