import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Building2, Store, ShoppingCart, Handshake, Settings, Check, Package } from 'lucide-react';
import ConsolidatedFieldsSection from './ConsolidatedFieldsSection';

interface EntityCreateFormProps {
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

const getEntityIdPrefix = (entityType: string) => {
  switch (entityType) {
    case 'hospital': return 'E';
    case 'store': return 'E';  
    case 'estore': return 'E';
    case 'channel_partner': return 'E';
    case 'system_management': return 'E';
    default: return 'E';
  }
};

const getModuleFilterType = (entityType: string): string => {
  switch (entityType) {
    case 'hospital': return 'hms';
    case 'store': return 'pstore';
    case 'estore': return 'estore';
    case 'channel_partner': return 'channel_partner';
    default: return 'hms';
  }
};

const getL02TableName = (entityType: string): { schema: string; table: string } => {
  switch (entityType) {
    case 'hospital':
      return { schema: 'hospitals', table: 'hospitals_master_l02' };
    case 'store':
      return { schema: 'pstores', table: 'stores_master_l02' };
    case 'estore':
      return { schema: 'estores', table: 'estores_master_l02' };
    case 'channel_partner':
      return { schema: 'cp', table: 'cp_master_l02' };
    default:
      return { schema: 'hospitals', table: 'hospitals_master_l02' };
  }
};

export const EntityCreateFormEnhanced: React.FC<EntityCreateFormProps> = ({
  isOpen,
  onClose,
  entityType,
  organizationId
}) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [availableModules, setAvailableModules] = useState<ModuleData[]>([]);
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [modulesLoading, setModulesLoading] = useState(true);
  const [locationData, setLocationData] = useState<LocationData[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  const [previewPlatformId, setPreviewPlatformId] = useState<string>('');
  const [platformIdLoading, setPlatformIdLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    entity_name: '',
    email: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
    currency: 'INR',
    language: 'English',
    description: '',
    manager_email: '',
    manager_name: '',
    assigned_manager_id: '',
    operating_hours: '',
    service_area: '',
    specialties: '',
    capacity: '',
    tax_id: '',
    website: '',
    social_media: '',
    emergency_contact: '',
    assignSelf: false,
    billing_cycle: 'monthly' as 'monthly' | 'annual',
    subscription_status: 'trial' as 'trial' | 'active',
    // Additional entity master L01 fields
    contact_person: '',
    notes: '',
    display_name: '',
    billing_email: '',
    incorporation_date: '',
    business_registration_number: '',
    certificate_of_incorporation_url: '',
    brand_name: '',
    is_regulated: false,
    assigned_manager_contact: '',
    // Hospital master L02 fields
    hospital_type: 'veterinary',
    total_beds: '',
    icu_beds: '',
    medical_equipment: '',
    admin_user_id: '',
    medical_waste_type: '',
    hospital_name: '',
    hospital_address: '',
    post_code: '',
    veterinary_specialties: [] as string[],
    veterinary_license_number: '',
    veterinary_license_expiry: '',
    operating_licenses: '',
    // Logo storage - consolidated field
    logo_storage: {
      url: '',
      file_path: '',
      storage_type: 'none' as 'external' | 'local' | 'hybrid' | 'none'
    },
    // Licenses - JSONB array
    licenses: [] as Array<{
      id?: string;
      license_number: string;
      license_type: string;
      license_expiry_date?: string;
      issuing_authority: string;
      status: string;
    }>,
    // Accreditations - JSONB array
    accreditations: [] as Array<{
      id?: string;
      accreditation_body: string;
      certification_date?: string;
      accreditation_type: string;
      certificate_number: string;
      valid_until?: string;
      status: string;
    }>,
    // Veterinary Practice-specific fields
    practice_type: 'small_animal',
    treatment_rooms: '0',
    surgical_suites: '0',
    chief_veterinarian_name: '',
    chief_veterinarian_contact: '',
    waste_management_protocol: '',
    // Outpatient / Preventive Care
    general_consultations: false,
    preventive_care: false,
    wellness_geriatric: false,
    microchipping: false,
    client_education: false,
    // Diagnostics
    laboratory_testing: false,
    diagnostic_imaging: false,
    cardiology_diagnostics: false,
    // Surgery & Procedures
    soft_tissue_surgery: false,
    orthopedic_surgery: false,
    emergency_surgery: false,
    minimally_invasive: false,
    dental_care: false,
    // Pharmacy & Therapeutics
    pharmacy_services: false,
    chemotherapy_cancer: false,
    pain_management: false,
    specialized_treatments: false,
    // Specialty Departments
    oncology_dept: false,
    neurology_dept: false,
    dermatology_dept: false,
    ophthalmology_dept: false,
    exotic_medicine: false,
    rehabilitation_physio: false,
    // Inpatient & Critical Care
    emergency_critical_care: false,
    hospitalization_monitoring: false,
    isolation_wards: false,
    nursing_care: false,
    grief_counseling: false,
    // Support & Client Services
    boarding_daycare: false,
    grooming_services: false,
    nutritional_counseling: false
  });

  const IconComponent = getEntityIcon(entityType);

  // Load available modules based on entity type
  useEffect(() => {
    if (isOpen) {
      loadAvailableModules();
      loadLocationData();
      generatePreviewPlatformId();
    }
  }, [isOpen, entityType]);

  // Regenerate platform ID when entity type changes
  useEffect(() => {
    if (isOpen && entityType) {
      generatePreviewPlatformId();
    }
  }, [entityType]);

  // Auto-fill manager fields when assign self is checked
  useEffect(() => {
    if (formData.assignSelf && user?.email) {
      setFormData(prev => ({
        ...prev,
        manager_name: user.user_metadata?.full_name || '',
        manager_email: user.email
      }));
    } else if (!formData.assignSelf) {
      // Clear manager fields when unchecked
      setFormData(prev => ({
        ...prev,
        manager_name: '',
        manager_email: ''
      }));
    }
  }, [formData.assignSelf, user]);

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
      const { data: locations, error } = await supabase
        .from('global_location_currency_master_l01')
        .select('*, ppp_multiplier, market_markup')
        .eq('is_active', true)
        .order('sort_order');

      if (error) throw error;

      setLocationData(locations?.map(loc => ({
        ...loc,
        combined_effect_multiplier: (loc.ppp_multiplier || 1.0) * (1 + (loc.market_markup || 0.0) / 100)
      })) || []);
      
      // Set default to India if available
      const defaultLocation = locations?.find(loc => loc.country_code === 'IN');
      if (defaultLocation) {
        const processedLocation = {
          ...defaultLocation,
        };
        setSelectedLocation(processedLocation);
        setFormData(prev => ({
          ...prev,
          country: processedLocation.country_name,
          currency: processedLocation.currency_code,
          language: processedLocation.language_name
        }));
      }
    } catch (error) {
      console.error('Error loading location data:', error);
      toast({
        title: "Error",
        description: "Failed to load location data",
        variant: "destructive"
      });
    }
  };

  const generatePreviewPlatformId = async () => {
    try {
      setPlatformIdLoading(true);
      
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
          prefix: getEntityIdPrefix(entityType),
          suffix_code: getCategoryCode(entityType)
        });

      if (platformIdError) {
        console.error('Error generating preview platform ID:', platformIdError);
        setPreviewPlatformId('Error generating ID');
        return;
      }

      setPreviewPlatformId(platformIdData || 'Unable to generate');
    } catch (error) {
      console.error('Error generating preview platform ID:', error);
      setPreviewPlatformId('Error generating ID');
    } finally {
      setPlatformIdLoading(false);
    }
  };

  const handleCountryChange = (countryName: string) => {
    const location = locationData.find(loc => loc.country_name === countryName);
    if (location) {
      const processedLocation = {
        ...location,
        combined_effect_multiplier: (location.ppp_multiplier || 1.0) * (1 + (location.market_markup || 0.0) / 100)
      };
      setSelectedLocation(processedLocation);
      setFormData(prev => ({
        ...prev,
        country: processedLocation.country_name,
        currency: processedLocation.currency_code,
        language: processedLocation.language_name
      }));
    }
  };

  const handleInputChange = (field: string, value: string | boolean | number) => {
    // List of fields that should be stored as boolean values
    const booleanFields = [
      'assignSelf',
      // Outpatient / Preventive Care
      'general_consultations', 'preventive_care', 'wellness_geriatric', 'microchipping', 'client_education',
      // Diagnostics
      'laboratory_testing', 'diagnostic_imaging', 'cardiology_diagnostics',
      // Surgery & Procedures
      'soft_tissue_surgery', 'orthopedic_surgery', 'emergency_surgery', 'minimally_invasive', 'dental_care',
      // Pharmacy & Therapeutics
      'pharmacy_services', 'chemotherapy_cancer', 'pain_management', 'specialized_treatments',
      // Specialty Departments
      'oncology_dept', 'neurology_dept', 'dermatology_dept', 'ophthalmology_dept', 'exotic_medicine', 'rehabilitation_physio',
      // Inpatient & Critical Care
      'emergency_critical_care', 'hospitalization_monitoring', 'isolation_wards', 'nursing_care', 'grief_counseling',
      // Support & Client Services
      'boarding_daycare', 'grooming_services', 'nutritional_counseling'
    ];

    if (booleanFields.includes(field)) {
      // For boolean fields, convert string values to actual booleans
      const boolValue = value === 'true' || value === true;
      setFormData(prev => ({ ...prev, [field]: boolValue }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleModuleToggle = (moduleId: string) => {
    setSelectedModules(prev => 
      prev.includes(moduleId) 
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const handleLogoStorageChange = (logoStorage: typeof formData.logo_storage) => {
    setFormData(prev => ({ ...prev, logo_storage: logoStorage }));
  };

  const handleLicensesChange = (licenses: typeof formData.licenses) => {
    setFormData(prev => ({ ...prev, licenses }));
  };

  const handleAccreditationsChange = (accreditations: typeof formData.accreditations) => {
    setFormData(prev => ({ ...prev, accreditations }));
  };

  const calculateTotalPrice = () => {
    const selected = availableModules.filter(module => selectedModules.includes(module.id));
    const baseTotal = selected.reduce((total, module) => total + module.base_price, 0);
    
    // Apply currency markup (combined effect multiplier) if location is selected
    let adjustedTotal = baseTotal;
    if (selectedLocation && selectedLocation.currency_code !== 'INR') {
      const combinedEffectMultiplier = selectedLocation.combined_effect_multiplier || 1.0;
      adjustedTotal = baseTotal * combinedEffectMultiplier;
    }
    
    return formData.billing_cycle === 'annual' ? adjustedTotal * 12 * 0.9 : adjustedTotal; // 10% discount for annual
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log('🚀 Starting entity creation process');
      console.log('EntityType:', entityType);
      console.log('OrganizationId:', organizationId);
      console.log('FormData:', formData);

      // Calculate selected module names early
      const selectedModuleNames = availableModules
        .filter(module => selectedModules.includes(module.id))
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
          prefix: getEntityIdPrefix(entityType),
          suffix_code: getCategoryCode(entityType)
        });

      console.log('Platform ID generation result:', { platformIdData, platformIdError });

      if (platformIdError) throw platformIdError;

      console.log('✅ Platform ID generated successfully:', platformIdData);

      // Generate unique entity ID
      const entityId = crypto.randomUUID();
      console.log('Generated entity ID:', entityId);

      // Create the entity using the appropriate database function based on entity type
      console.log('About to create entity with organizationId:', organizationId);
      console.log('Form data being used:', formData);
      
      let entityData, entityError;
      
      if (entityType === 'hospital') {
        // Use the simplified master hospital entity creation function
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
            p_veterinary_specialties: Array.isArray(formData.veterinary_specialties) ? formData.veterinary_specialties : null,
            p_veterinary_license_number: formData.veterinary_license_number || null,
            p_veterinary_license_expiry: formData.veterinary_license_expiry || null,
            p_operating_licenses: formData.operating_licenses || null,
            p_services: null,
            p_medical_equipment: formData.medical_equipment || null,
            p_accreditation_details: formData.accreditations || null,
            p_organization_platform_id: null, // Will be looked up by the function
            p_logo_storage: formData.logo_storage,
            p_licenses: formData.licenses,
            p_accreditations: formData.accreditations,
            // Service parameters (Outpatient / Preventive Care)
            p_general_consultations: formData.general_consultations,
            p_preventive_care: formData.preventive_care,
            p_wellness_geriatric: formData.wellness_geriatric,
            p_microchipping: formData.microchipping,
            p_client_education: formData.client_education,
            // Service parameters (Diagnostics)
            p_laboratory_testing: formData.laboratory_testing,
            p_diagnostic_imaging: formData.diagnostic_imaging,
            p_cardiology_diagnostics: formData.cardiology_diagnostics,
            // Service parameters (Surgery & Procedures)
            p_soft_tissue_surgery: formData.soft_tissue_surgery,
            p_orthopedic_surgery: formData.orthopedic_surgery,
            p_emergency_surgery: formData.emergency_surgery,
            p_minimally_invasive: formData.minimally_invasive,
            p_dental_care: formData.dental_care,
            // Service parameters (Pharmacy & Therapeutics)
            p_pharmacy_services: formData.pharmacy_services,
            p_chemotherapy_cancer: formData.chemotherapy_cancer,
            p_pain_management: formData.pain_management,
            p_specialized_treatments: formData.specialized_treatments,
            // Service parameters (Specialty Departments)
            p_oncology_dept: formData.oncology_dept,
            p_neurology_dept: formData.neurology_dept,
            p_dermatology_dept: formData.dermatology_dept,
            p_ophthalmology_dept: formData.ophthalmology_dept,
            p_exotic_medicine: formData.exotic_medicine,
            p_rehabilitation_physio: formData.rehabilitation_physio,
            // Service parameters (Inpatient & Critical Care)
            p_emergency_critical_care: formData.emergency_critical_care,
            p_hospitalization_monitoring: formData.hospitalization_monitoring,
            p_isolation_wards: formData.isolation_wards,
            p_nursing_care: formData.nursing_care,
            p_grief_counseling: formData.grief_counseling,
            // Service parameters (Support & Client Services)
            p_boarding_daycare: formData.boarding_daycare,
            p_grooming_services: formData.grooming_services,
            p_nutritional_counseling: formData.nutritional_counseling
          });
        entityData = result.data;
        entityError = result.error;
      } else {
        // For other entity types, use the unified CRUD function for creation
        const result = await supabase
          .rpc('crud_entity_master_l01_function', {
            operation: 'CREATE',
            p_entity_type: entityType,
            p_entity_id: entityId,
            p_organization_id: organizationId,
            p_entity_platform_id: platformIdData,
            p_entity_name: formData.entity_name,
            p_email: formData.email,
            p_phone: formData.phone,
            p_address: `${formData.address_line1}${formData.address_line2 ? ', ' + formData.address_line2 : ''}`,
            p_city: formData.city,
            p_state: formData.state,
            p_postal_code: formData.postal_code,
            p_country: formData.country,
            p_currency: formData.currency,
            p_language: formData.language,
            p_description: formData.description,
            p_manager_name: formData.manager_name,
            p_manager_email: managerEmail,
            p_emergency_contact_number: formData.emergency_contact,
            p_vat_gst_number: formData.tax_id,
            p_logo_storage: formData.logo_storage,
            p_licenses: formData.licenses,
            p_accreditations: formData.accreditations,
            p_website: formData.website,
            p_operating_hours: formData.operating_hours,
            p_service_area: formData.service_area,
            p_specialties: formData.specialties,
            p_capacity: formData.capacity,
            p_social_media: formData.social_media,
            p_secondary_color: '#64748b',
            p_primary_color: '#0ea5e9',
            p_accent_color: '#f59e0b',
            p_module_names: selectedModuleNames
          });
        entityData = result.data;
        entityError = result.error;
      }

      console.log('Entity creation result:', { entityData, entityError });
      
      if (entityError) {
        console.error('Entity creation error details:', entityError);
        throw entityError;
      }

      // Post-insert verification: ensure rows exist in expected tables
      try {
        // Verify global entity row
        const { data: verifyGlobalRow, error: verifyGlobalError } = await supabase
          .from('global.entity_master_l01' as any)
          .select('entity_id')
          .eq('entity_id', entityId)
          .maybeSingle();

        if (verifyGlobalError) {
          console.warn('Post-insert verification (global.entity_master_l01) error:', verifyGlobalError);
        }

        if (!verifyGlobalRow) {
          throw new Error('Post-insert verification failed: entity not found in global.entity_master_l01');
        }

        // If hospital, verify hospital L02 row was created
        if (entityType === 'hospital') {
          const { data: verifyHospitalRow, error: verifyHospitalError } = await supabase
            .from('hospitals.hospital_master_l02' as any)
            .select('entity_id')
            .eq('entity_id', entityId)
            .maybeSingle();

          if (verifyHospitalError) {
            console.warn('Post-insert verification (hospitals.hospital_master_l02) error:', verifyHospitalError);
          }

          if (!verifyHospitalRow) {
            throw new Error('Post-insert verification failed: hospital not found in hospitals.hospital_master_l02');
          }
        }
      } catch (verifyErr) {
        console.error('❌ Entity post-insert verification failed:', verifyErr);
        toast({
          title: 'Entity creation verification failed',
          description: verifyErr instanceof Error ? verifyErr.message : 'Rows were not found in expected tables after creation.',
          variant: 'destructive',
        });
        throw verifyErr;
      }

      // Create entity-specific l02 record with module subscription details using RPC functions
      // Note: For hospitals, this is already handled by create_hospital_entity function
      
      if (entityType !== 'hospital') {
        const trialEndDate = new Date();
        trialEndDate.setDate(trialEndDate.getDate() + 30); // 30-day trial

        const nextBillingDate = new Date();
        if (formData.billing_cycle === 'annual') {
          nextBillingDate.setFullYear(nextBillingDate.getFullYear() + 1);
        } else {
          nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
        }

        // Use appropriate RPC function based on entity type
        const rpcFunctionName = `create_${entityType}_l02`;
        
        // Prepare parameters for non-hospital entity types
        const rpcParams: any = {
          entity_platform_id: platformIdData,
          admin_user_id: user?.id,
          entity_id: entityId,
          organization_id: organizationId,
          country: formData.country,
          currency: formData.currency,
          language: formData.language,
          modules: selectedModuleNames,
          trial_end_date: trialEndDate.toISOString(),
          next_billing_date: nextBillingDate.toISOString(),
          billing_cycle: formData.billing_cycle
        };
        
        const { error: l02Error } = await supabase.rpc(rpcFunctionName, rpcParams);

        if (l02Error) {
          console.error('L02 creation error:', l02Error);
          throw l02Error;
        }
      }

      toast({
        title: "Entity Created Successfully",
        description: `${entityType.charAt(0).toUpperCase() + entityType.slice(1)} "${formData.entity_name}" has been created with ${selectedModules.length} modules selected. Platform ID: ${platformIdData}`,
      });

      onClose();
      
      // Reset form
      setFormData({
        entity_name: '',
        email: '',
        phone: '',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'India',
        currency: 'INR',
        language: 'English',
        description: '',
        manager_email: '',
        manager_name: '',
        assigned_manager_id: '',
        operating_hours: '',
        service_area: '',
        specialties: '',
        capacity: '',
        tax_id: '',
        website: '',
        social_media: '',
        emergency_contact: '',
        assignSelf: false,
        billing_cycle: 'monthly',
        subscription_status: 'trial',
        // Additional entity master L01 fields
        contact_person: '',
        notes: '',
        display_name: '',
        billing_email: '',
        incorporation_date: '',
        business_registration_number: '',
        certificate_of_incorporation_url: '',
        brand_name: '',
        is_regulated: false,
        assigned_manager_contact: '',
        // Hospital master L02 fields
        hospital_type: 'veterinary',
        total_beds: '',
        icu_beds: '',
        medical_equipment: '',
        admin_user_id: '',
        medical_waste_type: '',
        hospital_name: '',
        hospital_address: '',
        post_code: '',
        veterinary_specialties: [] as string[],
        veterinary_license_number: '',
        veterinary_license_expiry: '',
        operating_licenses: '',
        // Logo storage - consolidated field reset
        logo_storage: {
          url: '',
          file_path: '',
          storage_type: 'none'
        },
        // Licenses and Accreditations - JSONB arrays reset
        licenses: [],
        accreditations: [],
        // Veterinary Practice-specific fields reset
        practice_type: 'small_animal',
        treatment_rooms: '0',
        surgical_suites: '0',
        chief_veterinarian_name: '',
        chief_veterinarian_contact: '',
        waste_management_protocol: '',
        // Outpatient / Preventive Care
        general_consultations: false,
        preventive_care: false,
        wellness_geriatric: false,
        microchipping: false,
        client_education: false,
        // Diagnostics
        laboratory_testing: false,
        diagnostic_imaging: false,
        cardiology_diagnostics: false,
        // Surgery & Procedures
        soft_tissue_surgery: false,
        orthopedic_surgery: false,
        emergency_surgery: false,
        minimally_invasive: false,
        dental_care: false,
        // Pharmacy & Therapeutics
        pharmacy_services: false,
        chemotherapy_cancer: false,
        pain_management: false,
        specialized_treatments: false,
        // Specialty Departments
        oncology_dept: false,
        neurology_dept: false,
        dermatology_dept: false,
        ophthalmology_dept: false,
        exotic_medicine: false,
        rehabilitation_physio: false,
        // Inpatient & Critical Care
        emergency_critical_care: false,
        hospitalization_monitoring: false,
        isolation_wards: false,
        nursing_care: false,
        grief_counseling: false,
        // Support & Client Services
        boarding_daycare: false,
        grooming_services: false,
        nutritional_counseling: false
      });
      setSelectedModules([]);

      // Refresh the page to show new entity
      window.location.reload();
    } catch (error: any) {
      console.error('Error creating entity:', error);
      console.error('Full error object:', JSON.stringify(error, null, 2));
      
      // Handle duplicate entity error
      if (error.code === '23505' && error.message?.includes('unique_entity_name_per_organization')) {
        toast({
          title: "Duplicate Entity",
          description: "An entity with this name already exists in your organization. Please choose a different name.",
          variant: "destructive",
        });
      } else {
        let errorMessage = 'An unexpected error occurred';
        if (error?.message) {
          errorMessage = error.message;
        } else if (error?.details) {
          errorMessage = error.details;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        toast({
          title: "Error Creating Entity",
          description: errorMessage,
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconComponent className="h-5 w-5" />
            Create New {entityType.charAt(0).toUpperCase() + entityType.slice(1).replace('_', ' ')}
          </DialogTitle>
          
          {/* Platform ID Preview */}
          <div className="mt-2 p-3 bg-muted/50 rounded-md border">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Entity Platform ID (Preview)</Label>
                <p className="text-xs text-muted-foreground">This will be your entity's unique identifier</p>
              </div>
              <div className="flex items-center gap-2">
                {platformIdLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full"></div>
                    <span className="text-sm text-muted-foreground">Generating...</span>
                  </div>
                ) : (
                  <>
                    <div className="font-mono text-lg font-bold text-primary">
                      {previewPlatformId || 'Not generated'}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={generatePreviewPlatformId}
                      disabled={platformIdLoading}
                      className="ml-2"
                    >
                      🔄
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Entity Details */}
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Basic Information</h3>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label htmlFor="entity_name">Entity Name *</Label>
                    <Input
                      id="entity_name"
                      value={formData.entity_name}
                      onChange={(e) => handleInputChange('entity_name', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="language">Language *</Label>
                    <Select value={formData.language} onValueChange={(value) => handleInputChange('language', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border border-border shadow-lg z-50">
                        {Array.from(new Set(locationData.map(location => location.language_name)))
                          .sort()
                          .map((languageName) => (
                            <SelectItem key={languageName} value={languageName}>
                              {languageName}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Address Information</h3>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label htmlFor="address_line1">Address Line 1</Label>
                    <Input
                      id="address_line1"
                      value={formData.address_line1}
                      onChange={(e) => handleInputChange('address_line1', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Select value={formData.country} onValueChange={handleCountryChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border border-border shadow-lg z-50">
                        {locationData.map((location) => (
                          <SelectItem key={location.id} value={location.country_name}>
                            {location.country_name} ({location.currency_symbol} {location.currency_code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="currency">Currency *</Label>
                    <Input
                      id="currency"
                      value={selectedLocation ? `${selectedLocation.currency_symbol} ${selectedLocation.currency_code} (${selectedLocation.currency_name})` : formData.currency}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Currency is automatically set based on selected country
                    </p>
                  </div>
                </div>
              </div>

              {/* Veterinary Practice-Specific Information */}
              {entityType === 'hospital' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Veterinary Practice Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="practice_type">Practice Type</Label>
                      <Select value={formData.practice_type} onValueChange={(value) => handleInputChange('practice_type', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select practice type" />
                        </SelectTrigger>
                        <SelectContent className="bg-background border border-border shadow-lg z-50">
                          <SelectItem value="small_animal">Small Animal Practice</SelectItem>
                          <SelectItem value="large_animal">Large Animal Practice</SelectItem>
                          <SelectItem value="mixed_practice">Mixed Animal Practice</SelectItem>
                          <SelectItem value="exotic">Exotic Animal Practice</SelectItem>
                          <SelectItem value="equine">Equine Practice</SelectItem>
                          <SelectItem value="wildlife">Wildlife Rehabilitation</SelectItem>
                          <SelectItem value="mobile">Mobile Veterinary Service</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="treatment_rooms">Treatment Rooms</Label>
                      <Input
                        id="treatment_rooms"
                        type="number"
                        min="0"
                        value={formData.treatment_rooms}
                        onChange={(e) => handleInputChange('treatment_rooms', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="surgical_suites">Surgical Suites</Label>
                      <Input
                        id="surgical_suites"
                        type="number"
                        min="0"
                        value={formData.surgical_suites}
                        onChange={(e) => handleInputChange('surgical_suites', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="chief_veterinarian_name">Chief Veterinarian Name</Label>
                      <Input
                        id="chief_veterinarian_name"
                        value={formData.chief_veterinarian_name}
                        onChange={(e) => handleInputChange('chief_veterinarian_name', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="chief_veterinarian_contact">Chief Veterinarian Contact</Label>
                      <Input
                        id="chief_veterinarian_contact"
                        value={formData.chief_veterinarian_contact}
                        onChange={(e) => handleInputChange('chief_veterinarian_contact', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="waste_management_protocol">Waste Management Protocol</Label>
                      <Input
                        id="waste_management_protocol"
                        value={formData.waste_management_protocol}
                        onChange={(e) => handleInputChange('waste_management_protocol', e.target.value)}
                        placeholder="e.g., Licensed disposal company name"
                      />
                    </div>
                  </div>

                  {/* Veterinary Services Offered */}
                  <div className="space-y-4">
                    <Label className="text-base font-medium">Veterinary Services Offered</Label>
                    
                    {/* Outpatient / Preventive Care */}
                    <div className="space-y-3 p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm flex items-center gap-2">
                          🏥 Outpatient / Preventive Care
                        </h4>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="select-all-outpatient"
                              checked={['general_consultations', 'preventive_care', 'wellness_geriatric', 'microchipping', 'client_education']
                                .every(key => formData[key as keyof typeof formData] === true)}
                              onCheckedChange={(checked) => {
                                ['general_consultations', 'preventive_care', 'wellness_geriatric', 'microchipping', 'client_education']
                                  .forEach(key => handleInputChange(key, checked || false));
                              }}
                            />
                            <Label htmlFor="select-all-outpatient" className="text-xs font-medium">Select All</Label>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {[
                          { key: 'general_consultations', label: 'General consultations & physical exams' },
                          { key: 'preventive_care', label: 'Preventive care (vaccinations, deworming, parasite control)' },
                          { key: 'wellness_geriatric', label: 'Wellness & geriatric care' },
                          { key: 'microchipping', label: 'Microchipping & identification' },
                          { key: 'client_education', label: 'Client education & training (first-aid, preventive care, behavior guidance)' }
                        ].map(({ key, label }) => (
                          <div key={key} className="flex items-center space-x-2">
                            <Checkbox
                              id={key}
                              checked={formData[key as keyof typeof formData] as boolean}
                              onCheckedChange={(checked) => handleInputChange(key, checked || false)}
                            />
                            <Label htmlFor={key} className="text-xs">{label}</Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Diagnostics */}
                    <div className="space-y-3 p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm flex items-center gap-2">
                          🧪 Diagnostics
                        </h4>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="select-all-diagnostics"
                              checked={['laboratory_testing', 'diagnostic_imaging', 'cardiology_diagnostics']
                                .every(key => formData[key as keyof typeof formData] === true)}
                              onCheckedChange={(checked) => {
                                ['laboratory_testing', 'diagnostic_imaging', 'cardiology_diagnostics']
                                  .forEach(key => handleInputChange(key, checked || false));
                              }}
                            />
                            <Label htmlFor="select-all-diagnostics" className="text-xs font-medium">Select All</Label>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {[
                          { key: 'laboratory_testing', label: 'Laboratory testing (CBC, biochemistry, urinalysis, cytology, histopathology)' },
                          { key: 'diagnostic_imaging', label: 'Diagnostic imaging (X-rays, ultrasound, endoscopy, CT/MRI in advanced centers)' },
                          { key: 'cardiology_diagnostics', label: 'Cardiology diagnostics (ECG, echocardiography, BP monitoring)' }
                        ].map(({ key, label }) => (
                          <div key={key} className="flex items-center space-x-2">
                            <Checkbox
                              id={key}
                              checked={formData[key as keyof typeof formData] as boolean}
                              onCheckedChange={(checked) => handleInputChange(key, checked || false)}
                            />
                            <Label htmlFor={key} className="text-xs">{label}</Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Surgery & Procedures */}
                    <div className="space-y-3 p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm flex items-center gap-2">
                          🔪 Surgery & Procedures
                        </h4>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="select-all-surgery"
                              checked={['soft_tissue_surgery', 'orthopedic_surgery', 'emergency_surgery', 'minimally_invasive', 'dental_care']
                                .every(key => formData[key as keyof typeof formData] === true)}
                              onCheckedChange={(checked) => {
                                ['soft_tissue_surgery', 'orthopedic_surgery', 'emergency_surgery', 'minimally_invasive', 'dental_care']
                                  .forEach(key => handleInputChange(key, checked || false));
                              }}
                            />
                            <Label htmlFor="select-all-surgery" className="text-xs font-medium">Select All</Label>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {[
                          { key: 'soft_tissue_surgery', label: 'Soft tissue surgery (spay/neuter, tumor removals, wound repair)' },
                          { key: 'orthopedic_surgery', label: 'Orthopedic surgery (fracture repair, cruciate surgery, joint procedures)' },
                          { key: 'emergency_surgery', label: 'Emergency surgery (GDV, C-section, trauma repair)' },
                          { key: 'minimally_invasive', label: 'Minimally invasive procedures (laparoscopy, arthroscopy, interventional radiology)' },
                          { key: 'dental_care', label: 'Dental care (cleaning, scaling, extractions, oral surgery)' }
                        ].map(({ key, label }) => (
                          <div key={key} className="flex items-center space-x-2">
                            <Checkbox
                              id={key}
                              checked={formData[key as keyof typeof formData] as boolean}
                              onCheckedChange={(checked) => handleInputChange(key, checked || false)}
                            />
                            <Label htmlFor={key} className="text-xs">{label}</Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Pharmacy & Therapeutics */}
                    <div className="space-y-3 p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm flex items-center gap-2">
                          💊 Pharmacy & Therapeutics
                        </h4>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="select-all-pharmacy"
                              checked={['pharmacy_services', 'chemotherapy_cancer', 'pain_management', 'specialized_treatments']
                                .every(key => formData[key as keyof typeof formData] === true)}
                              onCheckedChange={(checked) => {
                                ['pharmacy_services', 'chemotherapy_cancer', 'pain_management', 'specialized_treatments']
                                  .forEach(key => handleInputChange(key, checked || false));
                              }}
                            />
                            <Label htmlFor="select-all-pharmacy" className="text-xs font-medium">Select All</Label>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {[
                          { key: 'pharmacy_services', label: 'Pharmacy services (medications, preventives, nutraceuticals)' },
                          { key: 'chemotherapy_cancer', label: 'Chemotherapy & cancer care' },
                          { key: 'pain_management', label: 'Pain management & physiotherapy (rehab, acupuncture)' },
                          { key: 'specialized_treatments', label: 'Specialized treatments (blood transfusions, IV fluids, oxygen therapy)' }
                        ].map(({ key, label }) => (
                          <div key={key} className="flex items-center space-x-2">
                            <Checkbox
                              id={key}
                              checked={formData[key as keyof typeof formData] as boolean}
                              onCheckedChange={(checked) => handleInputChange(key, checked || false)}
                            />
                            <Label htmlFor={key} className="text-xs">{label}</Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Specialty Departments */}
                    <div className="space-y-3 p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm flex items-center gap-2">
                          🧩 Specialty Departments
                        </h4>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="select-all-specialty"
                              checked={['oncology_dept', 'neurology_dept', 'dermatology_dept', 'ophthalmology_dept', 'exotic_medicine', 'rehabilitation_physio']
                                .every(key => formData[key as keyof typeof formData] === true)}
                              onCheckedChange={(checked) => {
                                ['oncology_dept', 'neurology_dept', 'dermatology_dept', 'ophthalmology_dept', 'exotic_medicine', 'rehabilitation_physio']
                                  .forEach(key => handleInputChange(key, checked || false));
                              }}
                            />
                            <Label htmlFor="select-all-specialty" className="text-xs font-medium">Select All</Label>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {[
                          { key: 'oncology_dept', label: 'Oncology (advanced cancer treatment)' },
                          { key: 'neurology_dept', label: 'Neurology (seizures, spinal surgeries)' },
                          { key: 'dermatology_dept', label: 'Dermatology (allergies, chronic skin disease)' },
                          { key: 'ophthalmology_dept', label: 'Ophthalmology (eye surgeries, cataracts, glaucoma)' },
                          { key: 'exotic_medicine', label: 'Exotic animal medicine (birds, reptiles, small mammals)' },
                          { key: 'rehabilitation_physio', label: 'Rehabilitation & physiotherapy (hydrotherapy, mobility support)' }
                        ].map(({ key, label }) => (
                          <div key={key} className="flex items-center space-x-2">
                            <Checkbox
                              id={key}
                              checked={formData[key as keyof typeof formData] as boolean}
                              onCheckedChange={(checked) => handleInputChange(key, checked || false)}
                            />
                            <Label htmlFor={key} className="text-xs">{label}</Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Inpatient & Critical Care */}
                    <div className="space-y-3 p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm flex items-center gap-2">
                          🩹 Inpatient & Critical Care
                        </h4>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="select-all-inpatient"
                              checked={['emergency_critical_care', 'hospitalization_monitoring', 'isolation_wards', 'nursing_care', 'grief_counseling']
                                .every(key => formData[key as keyof typeof formData] === true)}
                              onCheckedChange={(checked) => {
                                ['emergency_critical_care', 'hospitalization_monitoring', 'isolation_wards', 'nursing_care', 'grief_counseling']
                                  .forEach(key => handleInputChange(key, checked || false));
                              }}
                            />
                            <Label htmlFor="select-all-inpatient" className="text-xs font-medium">Select All</Label>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {[
                          { key: 'emergency_critical_care', label: 'Emergency & critical care (24/7 ICU in advanced hospitals)' },
                          { key: 'hospitalization_monitoring', label: 'Hospitalization & inpatient monitoring' },
                          { key: 'isolation_wards', label: 'Isolation wards (infectious diseases)' },
                          { key: 'nursing_care', label: 'Nursing care (bandaging, wound care, feeding support)' },
                          { key: 'grief_counseling', label: 'Pet loss & grief counseling' }
                        ].map(({ key, label }) => (
                          <div key={key} className="flex items-center space-x-2">
                            <Checkbox
                              id={key}
                              checked={formData[key as keyof typeof formData] as boolean}
                              onCheckedChange={(checked) => handleInputChange(key, checked || false)}
                            />
                            <Label htmlFor={key} className="text-xs">{label}</Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Support & Client Services */}
                    <div className="space-y-3 p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm flex items-center gap-2">
                          🛒 Support & Client Services
                        </h4>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="select-all-support"
                              checked={['boarding_daycare', 'grooming_services', 'nutritional_counseling']
                                .every(key => formData[key as keyof typeof formData] === true)}
                              onCheckedChange={(checked) => {
                                ['boarding_daycare', 'grooming_services', 'nutritional_counseling']
                                  .forEach(key => handleInputChange(key, checked || false));
                              }}
                            />
                            <Label htmlFor="select-all-support" className="text-xs font-medium">Select All</Label>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {[
                          { key: 'boarding_daycare', label: 'Pet boarding & daycare (some hospitals)' },
                          { key: 'grooming_services', label: 'Grooming & hygiene services' },
                          { key: 'nutritional_counseling', label: 'Nutritional counseling & therapeutic diets' }
                        ].map(({ key, label }) => (
                          <div key={key} className="flex items-center space-x-2">
                            <Checkbox
                              id={key}
                              checked={formData[key as keyof typeof formData] as boolean}
                              onCheckedChange={(checked) => handleInputChange(key, checked || false)}
                            />
                            <Label htmlFor={key} className="text-xs">{label}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Module Selection & Subscription */}
            <div className="space-y-6">
              {/* Management Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Management Information
                  </CardTitle>
                  <CardDescription>
                    Configure management settings for this entity
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="assignSelf"
                      checked={formData.assignSelf}
                      onCheckedChange={(checked) => {
                        handleInputChange('assignSelf', checked || false);
                        if (checked && user) {
                          handleInputChange('manager_email', user.email || '');
                          handleInputChange('manager_name', user.user_metadata?.full_name || '');
                        } else {
                          handleInputChange('manager_email', '');
                          handleInputChange('manager_name', '');
                        }
                      }}
                    />
                    <Label htmlFor="assignSelf">Assign myself as manager</Label>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <Label htmlFor="manager_name">Manager Name</Label>
                      <Input
                        id="manager_name"
                        value={formData.manager_name}
                        onChange={(e) => handleInputChange('manager_name', e.target.value)}
                        disabled={formData.assignSelf}
                      />
                    </div>
                    <div>
                      <Label htmlFor="manager_email">Manager Email</Label>
                      <Input
                        id="manager_email"
                        type="email"
                        value={formData.manager_email}
                        onChange={(e) => handleInputChange('manager_email', e.target.value)}
                        disabled={formData.assignSelf}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Consolidated Fields Section - Logo, Licenses, Accreditations */}
              <ConsolidatedFieldsSection
                logoStorage={formData.logo_storage}
                licenses={formData.licenses}
                accreditations={formData.accreditations}
                onLogoStorageChange={handleLogoStorageChange}
                onLicensesChange={handleLicensesChange}
                onAccreditationsChange={handleAccreditationsChange}
              />

              {/* Subscription Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Subscription Configuration
                  </CardTitle>
                  <CardDescription>
                    Configure billing and subscription settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Subscription Status</Label>
                    <Select value={formData.subscription_status} onValueChange={(value: 'trial' | 'active') => handleInputChange('subscription_status', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="trial">Trial (30 days)</SelectItem>
                        <SelectItem value="active">Active (Immediate billing)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Billing Cycle</Label>
                    <Select value={formData.billing_cycle} onValueChange={(value: 'monthly' | 'annual') => handleInputChange('billing_cycle', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="annual">Annual (10% discount)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {selectedModules.length > 0 && (
                    <div className="pt-4 border-t">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Total Price:</span>
                        <span className="text-lg font-bold">
                          {new Intl.NumberFormat('en-IN', {
                            style: 'currency',
                            currency: formData.currency,
                            minimumFractionDigits: 0
                          }).format(calculateTotalPrice())} 
                          <span className="text-sm font-normal">/{formData.billing_cycle === 'annual' ? 'year' : 'month'}</span>
                        </span>
                      </div>
                      {formData.billing_cycle === 'annual' && (
                        <div className="text-sm text-green-600">10% annual discount applied</div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Module Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Select Modules
                  </CardTitle>
                  <CardDescription>
                    Choose the modules that will be available for this {entityType}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {modulesLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      <span className="ml-2">Loading modules...</span>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {availableModules.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No modules available for {entityType}
                        </div>
                      ) : (
                        availableModules.map((module) => (
                          <div
                            key={module.id}
                            className={`border rounded-lg p-4 transition-all ${
                              selectedModules.includes(module.id) 
                                ? 'border-primary bg-primary/5' 
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <Checkbox
                                checked={selectedModules.includes(module.id)}
                                onCheckedChange={() => handleModuleToggle(module.id)}
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-medium text-sm">{module.module_display_name}</h4>
                                   <Badge variant="outline">
                                     {(() => {
                                       let price = module.base_price;
                                       // Apply currency markup if location is selected and not INR
                                       if (selectedLocation && selectedLocation.currency_code !== 'INR') {
                                         const combinedEffectMultiplier = selectedLocation.combined_effect_multiplier || 1.0;
                                         price = module.base_price * combinedEffectMultiplier;
                                       }
                                       return new Intl.NumberFormat('en-IN', {
                                         style: 'currency',
                                         currency: formData.currency,
                                         minimumFractionDigits: 0
                                       }).format(price);
                                     })()}/mo
                                   </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {module.module_description}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || selectedModules.length === 0}>
              {loading ? 'Creating...' : `Create ${entityType.charAt(0).toUpperCase() + entityType.slice(1)}`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EntityCreateFormEnhanced;