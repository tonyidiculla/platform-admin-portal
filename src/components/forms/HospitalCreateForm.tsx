import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Building2, Store, ShoppingCart, Handshake, Settings } from 'lucide-react';
import FormFactory from './FormFactory';
import { 
  createHospitalEntityFormConfig, 
  hospitalCreateFormValidationSchema 
} from './configs/hospitalCreateFormConfig';

interface HospitalCreateFormProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: string;
  organizationId: string;
}

interface ModuleData {
  id: string;
  module_name: string;
  module_display_name: string;
  module_description: string;
  base_price: number;
  solution_type: string;
  is_active: boolean;
}

interface LocationData {
  id: string;
  country_name: string;
  country_code: string;
  currency_code: string;
  currency_name: string;
  currency_symbol: string;
  language_name: string;
  is_active: boolean;
  ppp_multiplier?: number;
  market_markup?: number;
  combined_effect_multiplier?: number;
}

const getEntityIcon = (entityType: string) => {
  switch (entityType) {
    case 'hospital': return Building2;
    case 'store': return Store;
    case 'estore': return ShoppingCart;
    case 'channel_partner': return Handshake;
    case 'system_management': return Settings;
    default: return Building2;
  }
};

const getModuleFilterType = (entityType: string): string => {
  switch (entityType) {
    case 'hospital': return 'HMS';
    case 'store': return 'pstore';
    case 'estore': return 'estore';
    case 'channel_partner': return 'channel_partner';
    default: return 'HMS';
  }
};

export const HospitalCreateForm: React.FC<HospitalCreateFormProps> = ({
  isOpen,
  onClose,
  entityType,
  organizationId
}) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [availableModules, setAvailableModules] = useState<ModuleData[]>([]);
  const [modulesLoading, setModulesLoading] = useState(true);
  const [locationData, setLocationData] = useState<LocationData[]>([]);

  const IconComponent = getEntityIcon(entityType);

  // Load available modules and location data
  useEffect(() => {
    if (isOpen) {
      loadAvailableModules();
      loadLocationData();
    }
  }, [isOpen, entityType]);

  const loadAvailableModules = async () => {
    try {
      setModulesLoading(true);
      const { data: modulesData, error } = await supabase.rpc('get_modules_data');

      if (error) throw error;

      const filterType = getModuleFilterType(entityType);
      const filteredModules = modulesData?.filter((module: any) => {
        if (!module.solution_type) return false;
        const solutionTypes = module.solution_type.split(',').map((type: string) => type.trim());
        return solutionTypes.includes(filterType);
      }) || [];

      setAvailableModules(filteredModules);
    } catch (error) {
      console.error('Error loading modules:', error);
      toast({
        title: "Error",
        description: "Failed to load available modules",
        variant: "destructive"
      });
    } finally {
      setModulesLoading(false);
    }
  };

  const loadLocationData = async () => {
    try {
      const { data, error } = await supabase
        .from('global.location_master_l01' as any)
        .select('*')
        .eq('is_active', true);

      if (error) throw error;
      setLocationData(data || []);
    } catch (error) {
      console.error('Error loading location data:', error);
    }
  };

  const handleSubmit = async (formData: any) => {
    setLoading(true);

    try {
      console.log('🚀 Starting entity creation process');
      console.log('EntityType:', entityType);
      console.log('OrganizationId:', organizationId);
      console.log('FormData:', formData);

      // Calculate selected module names
      const selectedModuleNames = availableModules
        .filter(module => formData.selected_modules?.includes(module.id))
        .map(module => module.module_name);

      // Determine the manager email
      const managerEmail = formData.assignSelf && user?.email 
        ? user.email 
        : formData.manager_email || null;

      console.log('Manager email determined:', managerEmail);

      // Generate platform ID
      const getCategoryCode = (entityType: string) => {
        switch (entityType) {
          case 'hospital': return '01';
          case 'estore': return '02';
          case 'store': return '03';
          case 'channel_partner': return '04';
          case 'system_management': return '05';
          default: return '01';
        }
      };
      
      const { data: platformIdData, error: platformIdError } = await supabase
        .rpc('generate_platform_id', {
          prefix: 'E',
          suffix_code: getCategoryCode(entityType)
        });

      console.log('Platform ID generation result:', { platformIdData, platformIdError });

      if (platformIdError) throw platformIdError;

      console.log('✅ Platform ID generated successfully:', platformIdData);

      // Generate unique entity ID
      const entityId = crypto.randomUUID();
      console.log('Generated entity ID:', entityId);

      // Create the hospital entity using the new function
      if (entityType === 'hospital') {
        const result = await supabase
          .rpc('create_hospital_entity', {
            p_entity_id: entityId,
            p_organization_id: organizationId,
            p_entity_name: formData.entity_name,
            p_entity_platform_id: platformIdData,
            p_entity_type: entityType,
            p_manager_name: formData.assignSelf && user ? (user.user_metadata?.full_name || user.email) : formData.manager_name,
            p_manager_email: managerEmail,
            p_email: formData.email,
            p_phone: formData.phone,
            p_address: `${formData.address_line1}${formData.address_line2 ? ', ' + formData.address_line2 : ''}`,
            p_city: formData.city,
            p_state: formData.state,
            p_country: formData.country,
            p_postal_code: formData.postal_code,
            p_website: formData.website,
            p_description: formData.description,
            p_currency: formData.currency,
            p_language: formData.language,
            p_admin_user_id: user?.id || null,
            p_hospital_type: formData.practice_type || null,
            p_total_beds: formData.capacity ? parseInt(formData.capacity) || 0 : 0,
            p_icu_beds: 0,
            p_practice_type: formData.practice_type || null,
            p_treatment_rooms: formData.treatment_rooms ? parseInt(formData.treatment_rooms) || 0 : 0,
            p_surgical_suites: formData.surgical_suites ? parseInt(formData.surgical_suites) || 0 : 0,
            p_chief_veterinarian_name: formData.chief_veterinarian_name || null,
            p_chief_veterinarian_contact: formData.chief_veterinarian_contact || null,
            p_waste_management_protocol: formData.waste_management_protocol || null,
            p_medical_waste_type: formData.medical_waste_type || 'general_medical',
            p_veterinary_specialties: Array.isArray(formData.veterinary_specialties) ? formData.veterinary_specialties : [],
            p_veterinary_license_number: formData.veterinary_license_number || null,
            p_veterinary_license_expiry: formData.veterinary_license_expiry || null,
            p_operating_licenses: formData.operating_licenses || null,
            p_services: null,
            p_medical_equipment: formData.medical_equipment || null,
            p_accreditation_details: null,
            p_organization_platform_id: null,
            p_logo_storage: { storage_type: 'none' },
            p_licenses: [],
            p_accreditations: [],
            p_emergency_contact_number: formData.emergency_contact || null,
            p_license_number: null,
            p_vat_gst_number: formData.tax_id || null,
            // Service parameters (Outpatient / Preventive Care)
            p_general_consultations: formData.general_consultations || false,
            p_preventive_care: formData.preventive_care || false,
            p_wellness_geriatric: formData.wellness_geriatric || false,
            p_microchipping: formData.microchipping || false,
            p_client_education: formData.client_education || false,
            // Service parameters (Diagnostics)
            p_laboratory_testing: formData.laboratory_testing || false,
            p_diagnostic_imaging: formData.diagnostic_imaging || false,
            p_cardiology_diagnostics: formData.cardiology_diagnostics || false,
            // Service parameters (Surgery & Procedures)
            p_soft_tissue_surgery: formData.soft_tissue_surgery || false,
            p_orthopedic_surgery: formData.orthopedic_surgery || false,
            p_emergency_surgery: formData.emergency_surgery || false,
            p_minimally_invasive: formData.minimally_invasive || false,
            p_dental_care: formData.dental_care || false,
            // Service parameters (Pharmacy & Therapeutics)
            p_pharmacy_services: formData.pharmacy_services || false,
            p_chemotherapy_cancer: formData.chemotherapy_cancer || false,
            p_pain_management: formData.pain_management || false,
            p_specialized_treatments: formData.specialized_treatments || false,
            // Service parameters (Specialty Departments)
            p_oncology_dept: formData.oncology_dept || false,
            p_neurology_dept: formData.neurology_dept || false,
            p_dermatology_dept: formData.dermatology_dept || false,
            p_ophthalmology_dept: formData.ophthalmology_dept || false,
            p_exotic_medicine: formData.exotic_medicine || false,
            p_rehabilitation_physio: formData.rehabilitation_physio || false,
            // Service parameters (Inpatient & Critical Care)
            p_emergency_critical_care: formData.emergency_critical_care || false,
            p_hospitalization_monitoring: formData.hospitalization_monitoring || false,
            p_isolation_wards: formData.isolation_wards || false,
            p_nursing_care: formData.nursing_care || false,
            p_grief_counseling: formData.grief_counseling || false,
            // Service parameters (Support & Client Services)
            p_boarding_daycare: formData.boarding_daycare || false,
            p_grooming_services: formData.grooming_services || false,
            p_nutritional_counseling: formData.nutritional_counseling || false
          });

        if (result.error) {
          console.error('Hospital creation error:', result.error);
          throw result.error;
        }

        console.log('✅ Hospital entity created successfully');
      }

      toast({
        title: "Entity Created Successfully",
        description: `${entityType.charAt(0).toUpperCase() + entityType.slice(1)} "${formData.entity_name}" has been created successfully. Platform ID: ${platformIdData}`,
      });

      onClose();
      
    } catch (error) {
      console.error('❌ Entity creation failed:', error);
      toast({
        title: "Error Creating Entity",
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Create module options for the form
  const moduleOptions = availableModules.map(module => ({
    value: module.id,
    label: `${module.module_display_name} - $${module.base_price}/month`
  }));

  // Get form configuration
  const formConfig = createHospitalEntityFormConfig(moduleOptions);

  // Default values based on user and entity type
  const defaultValues = {
    country: 'India',
    currency: 'INR',
    language: 'English',
    practice_type: 'small_animal',
    medical_waste_type: 'general_medical',
    billing_cycle: 'monthly',
    assignSelf: false,
    ...(user && {
      manager_name: user.user_metadata?.full_name || '',
      manager_email: user.email || ''
    })
  };

  if (modulesLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <IconComponent className="h-5 w-5" />
              Loading Modules...
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconComponent className="h-5 w-5" />
            Create New {entityType.charAt(0).toUpperCase() + entityType.slice(1).replace('_', ' ')}
          </DialogTitle>
        </DialogHeader>
        
        <FormFactory
          config={formConfig}
          onSubmit={handleSubmit}
          onCancel={onClose}
          defaultValues={defaultValues}
          loading={loading}
        />
      </DialogContent>
    </Dialog>
  );
};

export default HospitalCreateForm;