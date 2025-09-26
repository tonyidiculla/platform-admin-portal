import React from "react";
import { User, PawPrint } from "lucide-react";
import { FormConfig } from "../types";
import { SpeciesOption, BreedOption } from "@/hooks/useFormSpeciesData";

export const createGlobalPetFormConfig = (
  onSubmit: (data: any) => Promise<void>,
  tmtSerialNumbersComponent?: React.ReactNode,
  speciesOptions: SpeciesOption[] = [],
  getBreedsBySpecies: (species: string) => BreedOption[] = () => []
): FormConfig => ({
  title: "Add New Pet & Owner",
  description: "Create a new pet record along with owner information for global access",
  maxWidth: "max-w-4xl",
  getBreedsBySpecies,
  sections: [
    {
      title: "Owner Information", 
      icon: User,
      collapsible: false,
      fields: [
        {
          name: "ownerFirstName",
          label: "First Name",
          type: "text",
          required: true,
          placeholder: "Enter first name",
          gridColumn: "half"
        },
        {
          name: "ownerLastName", 
          label: "Last Name",
          type: "text",
          required: true,
          placeholder: "Enter last name",
          gridColumn: "half"
        },
        {
          name: "ownerEmail",
          label: "Email",
          type: "email",
          required: true,
          placeholder: "Enter email address",
          gridColumn: "half"
        },
        {
          name: "ownerPhone",
          label: "Phone",
          type: "phone",
          placeholder: "Enter phone number",
          gridColumn: "half"
        },
        {
          name: "ownerAddress",
          label: "Address",
          type: "text",
          placeholder: "Enter address",
          gridColumn: "full"
        },
        {
          name: "ownerCity",
          label: "City",
          type: "text",
          placeholder: "Enter city",
          gridColumn: "half"
        },
        {
          name: "ownerState",
          label: "State",
          type: "text",
          placeholder: "Enter state",
          gridColumn: "half"
        },
        {
          name: "ownerPostalCode",
          label: "Postal Code",
          type: "text",
          placeholder: "Enter postal code",
          gridColumn: "half"
        },
        {
          name: "emergencyContactName",
          label: "Emergency Contact Name",
          type: "text",
          placeholder: "Enter emergency contact name",
          gridColumn: "half"
        },
        {
          name: "emergencyContactPhone",
          label: "Emergency Contact Phone",
          type: "phone",
          placeholder: "Enter emergency contact phone",
          gridColumn: "half"
        },
        {
          name: "ownerNotes",
          label: "Notes",
          type: "textarea",
          placeholder: "Additional notes about the owner",
          rows: 2,
          gridColumn: "full"
        }
      ]
    },
    {
      title: "Pet Information",
      icon: PawPrint,
      collapsible: false,
      fields: [
        {
          name: "petName",
          label: "Pet Name",
          type: "text",
          required: true,
          placeholder: "Enter pet name",
          gridColumn: "half"
        },
        {
          name: "species",
          label: "Species",
          type: "select",
          required: true,
          placeholder: "Select species",
          gridColumn: "half",
          options: speciesOptions.length > 0 ? speciesOptions : [
            { value: "Dog", label: "Dog" },
            { value: "Cat", label: "Cat" },
            { value: "Bird", label: "Bird" },
            { value: "Rabbit", label: "Rabbit" },
            { value: "Horse", label: "Horse" },
            { value: "Fish", label: "Fish" },
            { value: "Reptile", label: "Reptile" },
            { value: "Other", label: "Other" }
          ]
        },
        {
          name: "breed",
          label: "Breed",
          type: "select",
          placeholder: "Select breed",
          gridColumn: "half",
          dependsOn: "species",
          showWhen: (values) => !!values.species,
          options: [],
          // This will be dynamically populated based on selected species
          validation: {
            message: "Please select a species first"
          }
        },
        {
          name: "age",
          label: "Age (years)",
          type: "number",
          placeholder: "Enter age",
          gridColumn: "half",
          validation: { min: 0, max: 50 }
        },
        {
          name: "weight",
          label: "Weight (kg)",
          type: "number",
          placeholder: "Enter weight",
          gridColumn: "half",
          validation: { min: 0 }
        },
        {
          name: "color",
          label: "Color",
          type: "text",
          placeholder: "Enter color",
          gridColumn: "half"
        },
        {
          name: "microchipId",
          label: "Microchip ID",
          type: "text",
          placeholder: "Enter microchip ID",
          gridColumn: "half"
        },
        {
          name: "medicalNotes",
          label: "Medical Notes",
          type: "textarea",
          placeholder: "Any medical conditions, allergies, or special notes...",
          rows: 3,
          gridColumn: "full"
        }
      ]
    },
    {
      title: "TrackMyTail (TMT) Information",
      icon: PawPrint,
      collapsible: false,
      customContent: tmtSerialNumbersComponent,
      fields: [
        {
          name: "tmtSubscriptionId",
          label: "TMT Subscription ID",
          type: "text",
          placeholder: "TrackMyTail subscription identifier",
          gridColumn: "half"
        },
        {
          name: "tmtSubscriptionStatus",
          label: "TMT Subscription Status",
          type: "select",
          placeholder: "Select TMT status",
          gridColumn: "half",
          options: [
            { value: "inactive", label: "Inactive" },
            { value: "active", label: "Active" },
            { value: "expired", label: "Expired" },
            { value: "suspended", label: "Suspended" }
          ]
        },
        {
          name: "tmtNotes",
          label: "TMT Notes",
          type: "textarea",
          placeholder: "Additional notes about TMT subscription or tag...",
          rows: 2,
          gridColumn: "full"
        }
      ]
    }
  ],
  submitButtonText: "Create Pet & Owner",
  onSubmit,
  defaultValues: {
    tmtSubscriptionStatus: "inactive"
  }
});