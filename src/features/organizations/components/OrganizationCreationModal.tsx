import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/shared/contexts/AuthContext';
import { Building } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface OrganizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  mode?: 'create' | 'edit';
  organization?: any;
}

export const OrganizationModal: React.FC<OrganizationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  mode = 'create',
  organization
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [generatedPlatformId, setGeneratedPlatformId] = useState<string>('');
  const [formData, setFormData] = useState<any>({
    // Company Details
    entity_platform_id: '',
    entity_name: '',
    entity_type: 'organization',
    brand_name: '',
    incorporation_date: '',
    business_registration_number: '',
    certificate_of_incorporation_url: '',
    is_regulated: undefined,
    vat_gst_number: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'United States',
    // Owner Information
    assign_me_as_owner: false,
    owner_platform_id: '',
    owner_first_name: '',
    owner_last_name: '',
    owner_email: '',
    // Manager Information
    assign_me_as_manager: false,
    manager_platform_id: '',
    manager_first_name: '',
    manager_last_name: '',
    manager_email: '',
    // Others
    licenses: '',
    accreditations: '',
    notes: '',
    // Organization Preferences
    website: '',
    currency: 'USD',
    language: 'English',
    status: 'active',
    logo_storage: '',
    primary_colour: '#3B82F6',
    secondary_colour: '#10B981',
    accent_colour: '#F59E0B'
  });

  // Generate platform ID when regulated entity selection changes
  const generatePlatformId = async (isRegulated: boolean) => {
    if (mode === 'edit' && formData.entity_platform_id) {
      // Don't regenerate if already exists (immutable)
      return;
    }

    try {
      // Generate base platform ID using existing function
      const { data, error } = await supabase.rpc('generate_enhanced_platform_id', {
        entity_type: 'organization',
        id_type: 'C'
      });

      if (error) {
        console.error('Platform ID generation error:', error);
        toast.error('Failed to generate platform ID');
        return;
      }

      if (data) {
        // Modify the generated ID to have correct category code
        // Replace C00 with C01 (regulated) or C02 (unregulated)
        const categoryCode = isRegulated ? '01' : '02';
        const correctedPlatformId = data.replace(/^C00/, 'C' + categoryCode);
        
        setGeneratedPlatformId(correctedPlatformId);
        setFormData((prev: any) => ({
          ...prev,
          entity_platform_id: correctedPlatformId
        }));
        
        const regulatedStatus = isRegulated ? 'Regulated (C01)' : 'Unregulated (C02)';
        console.log('Generated Platform ID:', correctedPlatformId, 'for', regulatedStatus);
        toast.success(`Platform ID generated: ${correctedPlatformId} - ${regulatedStatus}`);
      }
    } catch (error) {
      console.error('Platform ID generation error:', error);
      toast.error('Failed to generate platform ID');
    }
  };

  // Initialize form data for edit mode
  useEffect(() => {
    if (mode === 'edit' && organization) {
      setFormData({
        ...formData,
        ...organization
      });
      // Set the existing platform ID for edit mode
      if (organization.entity_platform_id) {
        setGeneratedPlatformId(organization.entity_platform_id);
      }
    }
    // Don't auto-generate platform ID on component mount
    // Only generate when user explicitly selects regulated status
  }, [mode, organization]);

  // Generate platform ID when modal opens in create mode
  useEffect(() => {
    if (isOpen && mode === 'create' && !generatedPlatformId) {
      // Only auto-generate if modal is actually open and no ID exists yet
      // Start with empty state - user must select regulated status to generate ID
      setGeneratedPlatformId('');
    }
  }, [isOpen, mode, generatedPlatformId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    try {
      setLoading(true);

      // Basic validation
      if (!formData.entity_name || !formData.country) {
        toast.error('Please fill in all required fields');
        return;
      }

      if (!generatedPlatformId) {
        toast.error('Platform ID must be generated. Please select regulated entity status.');
        return;
      }

      if (mode === 'create') {
        // Use the CRUD function with all comprehensive parameters
        const { data, error } = await supabase.rpc('crud_entity_master_l01', {
          operation: 'CREATE',
          p_entity_name: formData.entity_name,
          p_display_name: formData.entity_name, // Use entity_name as display_name
          p_entity_type: 'organization',
          p_organization_id: null,
          p_is_active: formData.status === 'active',
          p_description: formData.notes,
          p_billing_email: '',
          p_vat_gst_number: formData.vat_gst_number,
          p_address: formData.address,
          p_city: formData.city,
          p_state: formData.state,
          p_postal_code: formData.postal_code,
          p_country: formData.country,
          p_phone: formData.phone,
          p_email: formData.owner_email || '',
          p_website: formData.website,
          p_contact_person: `${formData.owner_first_name} ${formData.owner_last_name}`.trim(),
          p_assigned_manager_id: null,
          p_currency: formData.currency,
          p_language: formData.language,
          p_emergency_contact_number: '',
          p_notes: formData.notes,
          p_accent_color: formData.accent_colour,
          p_status: formData.status,
          // Owner fields
          p_owner_first_name: formData.owner_first_name,
          p_owner_last_name: formData.owner_last_name,
          p_owner_email: formData.owner_email,
          p_owner_user_id: formData.assign_me_as_owner ? user?.id : null,
          // Manager fields
          p_manager_first_name: formData.manager_first_name,
          p_manager_last_name: formData.manager_last_name,
          p_manager_email: formData.manager_email,
          // Enhanced fields
          p_brand_name: formData.brand_name,
          p_incorporation_date: formData.incorporation_date || null,
          p_is_regulated: formData.is_regulated
        });

        if (error) {
          console.error('Create error:', error);
          toast.error(`Failed to create organization: ${error.message}`);
          return;
        }

        toast.success('Organization created successfully!');
      } else {
        // Update mode
        const { data, error } = await supabase.rpc('crud_entity_master_l01', {
          operation: 'UPDATE',
          p_entity_id: formData.entity_id,
          p_entity_name: formData.entity_name,
          p_display_name: formData.entity_name,
          p_entity_type: 'organization',
          p_organization_id: formData.organization_id,
          p_is_active: formData.status === 'active',
          p_description: formData.notes,
          p_billing_email: '',
          p_vat_gst_number: formData.vat_gst_number,
          p_address: formData.address,
          p_city: formData.city,
          p_state: formData.state,
          p_postal_code: formData.postal_code,
          p_country: formData.country,
          p_phone: formData.phone,
          p_email: formData.owner_email || '',
          p_website: formData.website,
          p_contact_person: `${formData.owner_first_name} ${formData.owner_last_name}`.trim(),
          p_assigned_manager_id: null,
          p_currency: formData.currency,
          p_language: formData.language,
          p_emergency_contact_number: '',
          p_notes: formData.notes,
          p_accent_color: formData.accent_colour,
          p_status: formData.status,
          // Owner fields
          p_owner_first_name: formData.owner_first_name,
          p_owner_last_name: formData.owner_last_name,
          p_owner_email: formData.owner_email,
          p_owner_user_id: formData.assign_me_as_owner ? user?.id : null,
          // Manager fields
          p_manager_first_name: formData.manager_first_name,
          p_manager_last_name: formData.manager_last_name,
          p_manager_email: formData.manager_email,
          // Enhanced fields
          p_brand_name: formData.brand_name,
          p_incorporation_date: formData.incorporation_date || null,
          p_is_regulated: formData.is_regulated
        });

        if (error) {
          console.error('Update error:', error);
          toast.error(`Failed to update organization: ${error.message}`);
          return;
        }

        toast.success('Organization updated successfully!');
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: value
    }));

    // Generate platform ID when regulated entity selection changes
    if (field === 'is_regulated') {
      generatePlatformId(value);
    }
  };

  // Handle "Assign me as owner" checkbox
  const handleAssignMeAsOwner = (checked: boolean) => {
    if (checked && user) {
      setFormData((prev: any) => ({
        ...prev,
        assign_me_as_owner: true,
        owner_platform_id: user.id,
        owner_first_name: user.user_metadata?.first_name || '',
        owner_last_name: user.user_metadata?.last_name || '',
        owner_email: user.email || ''
      }));
    } else {
      setFormData((prev: any) => ({
        ...prev,
        assign_me_as_owner: false
      }));
    }
  };

  // Handle "Assign me as manager" checkbox
  const handleAssignMeAsManager = (checked: boolean) => {
    if (checked && user) {
      setFormData((prev: any) => ({
        ...prev,
        assign_me_as_manager: true,
        manager_platform_id: user.id,
        manager_first_name: user.user_metadata?.first_name || '',
        manager_last_name: user.user_metadata?.last_name || '',
        manager_email: user.email || ''
      }));
    } else {
      setFormData((prev: any) => ({
        ...prev,
        assign_me_as_manager: false
      }));
    }
  };

  // Handle file upload for storage fields
  const handleFileUpload = (file: File, fieldName: string, storageFolder: string) => {
    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast.error('File size must be less than 10MB');
      return;
    }

    // Generate storage path with timestamp and sanitized filename  
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const storagePath = `/storage/${storageFolder}/${timestamp}_${sanitizedName}`;
    
    // Update form data with storage path
    handleInputChange(fieldName, storagePath);
    
    // Show success message
    toast.success(`File "${file.name}" selected for upload`);
    
    // Here you would typically upload the file to your storage service
    console.log('File selected for upload:', {
      originalName: file.name,
      size: file.size,
      type: file.type,
      storagePath: storagePath
    });
    
    // TODO: Implement actual file upload to storage service
    // uploadFileToStorage(file, storagePath);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            {mode === 'create' ? 'Create Organization' : 'Edit Organization'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Company Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Company Details</h3>
            
            {/* Entity Platform ID - Show only in edit mode */}
            {mode === 'edit' && formData.entity_platform_id && (
              <div className="space-y-2">
                <Label htmlFor="entity_platform_id">Entity Platform ID</Label>
                <Input
                  id="entity_platform_id"
                  value={formData.entity_platform_id}
                  disabled
                  className="bg-muted"
                />
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entity_name">Entity Name *</Label>
                <Input
                  id="entity_name"
                  value={formData.entity_name}
                  onChange={(e) => handleInputChange('entity_name', e.target.value)}
                  placeholder="Enter organization name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="organization_platform_id">Organization Platform ID</Label>
                <Input
                  id="organization_platform_id"
                  value={generatedPlatformId}
                  disabled
                  className="bg-muted"
                  placeholder={generatedPlatformId ? generatedPlatformId : "Select regulated entity to generate ID"}
                />
                {generatedPlatformId && (
                  <p className="text-xs text-muted-foreground">
                    Platform ID is auto-generated and immutable once saved
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand_name">Brand Name</Label>
                <Input
                  id="brand_name"
                  value={formData.brand_name}
                  onChange={(e) => handleInputChange('brand_name', e.target.value)}
                  placeholder="Brand name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="incorporation_date">Incorporation Date</Label>
                <Input
                  id="incorporation_date"
                  type="date"
                  value={formData.incorporation_date}
                  onChange={(e) => handleInputChange('incorporation_date', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="business_registration_number">Business Registration Number</Label>
                <Input
                  id="business_registration_number"
                  value={formData.business_registration_number}
                  onChange={(e) => handleInputChange('business_registration_number', e.target.value)}
                  placeholder="Registration number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="certificate_of_incorporation_url">Certificate of Registration</Label>
                <div className="flex gap-2">
                  <Input
                    id="certificate_of_incorporation_url"
                    value={formData.certificate_of_incorporation_url}
                    onChange={(e) => handleInputChange('certificate_of_incorporation_url', e.target.value)}
                    placeholder="/storage/certificates/certificate.pdf"
                    className="flex-1"
                  />
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleFileUpload(file, 'certificate_of_incorporation_url', 'certificates');
                      }
                    }}
                    className="w-32"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Upload certificate file or enter storage path manually
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="is_regulated">Regulated Entity? *</Label>
                <Select
                  value={formData.is_regulated === undefined ? '' : (formData.is_regulated ? 'yes' : 'no')}
                  onValueChange={(value) => handleInputChange('is_regulated', value === 'yes')}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select to generate Platform ID" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes - Regulated (C01)</SelectItem>
                    <SelectItem value="no">No - Unregulated (C02)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Selecting this will auto-generate your Organization Platform ID
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="vat_gst_number">GST-VAT Number</Label>
                <Input
                  id="vat_gst_number"
                  value={formData.vat_gst_number}
                  onChange={(e) => handleInputChange('vat_gst_number', e.target.value)}
                  placeholder="GST/VAT number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Contact Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Street address"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  placeholder="City"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                  placeholder="State"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="postal_code">Post Code</Label>
                <Input
                  id="postal_code"
                  value={formData.postal_code}
                  onChange={(e) => handleInputChange('postal_code', e.target.value)}
                  placeholder="Postal code"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Input
                  id="country"
                  value={formData.country}
                  onChange={(e) => handleInputChange('country', e.target.value)}
                  placeholder="Country"
                  required
                />
              </div>
            </div>
          </div>

          {/* Owner Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Owner Information</h3>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="assign_me_as_owner"
                checked={formData.assign_me_as_owner}
                onChange={(e) => handleAssignMeAsOwner(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="assign_me_as_owner">Assign me as owner</Label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="owner_platform_id">Owner ID</Label>
                <Input
                  id="owner_platform_id"
                  value={formData.owner_platform_id}
                  onChange={(e) => handleInputChange('owner_platform_id', e.target.value)}
                  placeholder="Owner platform ID"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="owner_email">Owner Email ID</Label>
                <Input
                  id="owner_email"
                  type="email"
                  value={formData.owner_email}
                  onChange={(e) => handleInputChange('owner_email', e.target.value)}
                  placeholder="owner@organization.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="owner_first_name">Owner First Name</Label>
                <Input
                  id="owner_first_name"
                  value={formData.owner_first_name}
                  onChange={(e) => handleInputChange('owner_first_name', e.target.value)}
                  placeholder="First name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="owner_last_name">Owner Last Name</Label>
                <Input
                  id="owner_last_name"
                  value={formData.owner_last_name}
                  onChange={(e) => handleInputChange('owner_last_name', e.target.value)}
                  placeholder="Last name"
                />
              </div>
            </div>
          </div>

          {/* Manager Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Manager Information</h3>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="assign_me_as_manager"
                checked={formData.assign_me_as_manager}
                onChange={(e) => handleAssignMeAsManager(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="assign_me_as_manager">Assign me as manager</Label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="manager_platform_id">Manager ID</Label>
                <Input
                  id="manager_platform_id"
                  value={formData.manager_platform_id}
                  onChange={(e) => handleInputChange('manager_platform_id', e.target.value)}
                  placeholder="Manager platform ID"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manager_email">Manager Email ID</Label>
                <Input
                  id="manager_email"
                  type="email"
                  value={formData.manager_email}
                  onChange={(e) => handleInputChange('manager_email', e.target.value)}
                  placeholder="manager@organization.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manager_first_name">Manager First Name</Label>
                <Input
                  id="manager_first_name"
                  value={formData.manager_first_name}
                  onChange={(e) => handleInputChange('manager_first_name', e.target.value)}
                  placeholder="First name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manager_last_name">Manager Last Name</Label>
                <Input
                  id="manager_last_name"
                  value={formData.manager_last_name}
                  onChange={(e) => handleInputChange('manager_last_name', e.target.value)}
                  placeholder="Last name"
                />
              </div>
            </div>
          </div>

          {/* Others */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Others</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="licenses">Licenses</Label>
                <Textarea
                  id="licenses"
                  value={formData.licenses}
                  onChange={(e) => handleInputChange('licenses', e.target.value)}
                  placeholder="Organization licenses"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="accreditations">Accreditations</Label>
                <Textarea
                  id="accreditations"
                  value={formData.accreditations}
                  onChange={(e) => handleInputChange('accreditations', e.target.value)}
                  placeholder="Organization accreditations"
                  rows={2}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Additional notes"
                rows={3}
              />
            </div>
          </div>

          {/* Organization Preferences */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Organization Preferences</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  placeholder="https://www.organization.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select
                  value={formData.currency}
                  onValueChange={(value) => handleInputChange('currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD - US Dollar</SelectItem>
                    <SelectItem value="EUR">EUR - Euro</SelectItem>
                    <SelectItem value="GBP">GBP - British Pound</SelectItem>
                    <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                    <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select
                  value={formData.language}
                  onValueChange={(value) => handleInputChange('language', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Spanish">Spanish</SelectItem>
                    <SelectItem value="French">French</SelectItem>
                    <SelectItem value="German">German</SelectItem>
                    <SelectItem value="Portuguese">Portuguese</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => handleInputChange('status', value)}
                  disabled={mode === 'create'}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
                {mode === 'create' && (
                  <p className="text-xs text-muted-foreground">
                    New organizations are created with Active status
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo_storage">Organization Logo</Label>
                <div className="flex gap-2">
                  <Input
                    id="logo_storage"
                    value={formData.logo_storage}
                    onChange={(e) => handleInputChange('logo_storage', e.target.value)}
                    placeholder="/storage/logos/organization-logo.png"
                    className="flex-1"
                  />
                  <Input
                    type="file"
                    accept=".jpg,.jpeg,.png,.gif,.svg,.webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleFileUpload(file, 'logo_storage', 'logos');
                      }
                    }}
                    className="w-32"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Upload logo image or enter storage path manually
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="primary_colour">Primary Colour</Label>
                <Input
                  id="primary_colour"
                  type="color"
                  value={formData.primary_colour}
                  onChange={(e) => handleInputChange('primary_colour', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="secondary_colour">Secondary Colour</Label>
                <Input
                  id="secondary_colour"
                  type="color"
                  value={formData.secondary_colour}
                  onChange={(e) => handleInputChange('secondary_colour', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="accent_colour">Accent Colour</Label>
                <Input
                  id="accent_colour"
                  type="color"
                  value={formData.accent_colour}
                  onChange={(e) => handleInputChange('accent_colour', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Processing...' : (mode === 'create' ? 'Create Organization' : 'Update Organization')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default OrganizationModal;