import React from "react";
import { User, PawPrint } from "lucide-react";
import { FormConfig } from "../types";
import { SpeciesOption, BreedOption } from "@/hooks/useFormSpeciesData";

export const createHospitalPatientFormConfig = (
  onSubmit: (data: any) => Promise<void>,
  tmtSerialNumbersComponent?: React.ReactNode,
  speciesOptions: SpeciesOption[] = [],
  getBreedsBySpecies: (species: string) => BreedOption[] = () => []
): FormConfig => ({
  title: "Add New Patient",
  description: "Register a new patient for this hospital",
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
          required: true,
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
          name: "dateOfBirth",
          label: "Date of Birth",
          type: "date",
          placeholder: "Select date of birth",
          gridColumn: "half"
        },
        {
          name: "gender",
          label: "Gender",
          type: "select",
          placeholder: "Select gender",
          gridColumn: "half",
          options: [
            { value: "Male", label: "Male" },
            { value: "Female", label: "Female" },
            { value: "Unknown", label: "Unknown" }
          ]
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
          name: "microchipNumber",
          label: "Microchip Number",
          type: "text",
          placeholder: "Enter microchip number",
          gridColumn: "half"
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
          placeholder: "TrackMyTail subscription ID",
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
          placeholder: "Additional notes about TMT subscription or tag",
          rows: 2,
          gridColumn: "full"
        }
      ]
    },
    {
      title: "Medical Information",
      icon: PawPrint,
      collapsible: true,
      defaultOpen: false,
      fields: [
        {
          name: "medicalHistory",
          label: "Medical History",
          type: "textarea",
          placeholder: "Enter medical history",
          rows: 3,
          gridColumn: "full"
        },
        {
          name: "currentMedications",
          label: "Current Medications",
          type: "textarea",
          placeholder: "List current medications",
          rows: 2,
          gridColumn: "full"
        }
      ]
    }
  ],
  submitButtonText: "Register Patient",
  onSubmit,
  defaultValues: {
    tmtSubscriptionStatus: "inactive",
    gender: "Unknown"
  }
});