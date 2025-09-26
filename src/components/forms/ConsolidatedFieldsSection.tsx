import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Upload, Link, FileImage, ExternalLink, Download } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface LogoStorage {
  url?: string;
  file_path?: string;
  storage_type: 'external' | 'local' | 'hybrid' | 'none';
}

interface License {
  id?: string;
  license_number: string;
  license_type: string;
  license_expiry_date?: string;
  issuing_authority: string;
  status: string;
  file_url?: string;
  file_path?: string;
}

interface Accreditation {
  id?: string;
  accreditation_body: string;
  certification_date?: string;
  accreditation_type: string;
  certificate_number: string;
  valid_until?: string;
  status: string;
  file_url?: string;
  file_path?: string;
}

interface ConsolidatedFieldsSectionProps {
  logoStorage: LogoStorage;
  licenses: License[];
  accreditations: Accreditation[];
  onLogoStorageChange: (logoStorage: LogoStorage) => void;
  onLicensesChange: (licenses: License[]) => void;
  onAccreditationsChange: (accreditations: Accreditation[]) => void;
}

export const ConsolidatedFieldsSection: React.FC<ConsolidatedFieldsSectionProps> = ({
  logoStorage,
  licenses,
  accreditations,
  onLogoStorageChange,
  onLicensesChange,
  onAccreditationsChange
}) => {
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingLicense, setUploadingLicense] = useState<string | null>(null);
  const [uploadingAccreditation, setUploadingAccreditation] = useState<string | null>(null);

  // Logo upload handler
  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid file type',
        description: 'Only image files are allowed for logos.',
        variant: 'destructive',
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Logo files must be less than 5MB.',
        variant: 'destructive',
      });
      return;
    }

    setUploadingLogo(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from('organization-logos')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('organization-logos')
        .getPublicUrl(filePath);

      onLogoStorageChange({
        url: publicUrl,
        file_path: filePath,
        storage_type: 'hybrid'
      });

      toast({
        title: 'Logo uploaded',
        description: 'Logo has been successfully uploaded.',
      });
    } catch (error: any) {
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload logo.',
        variant: 'destructive',
      });
    }
    setUploadingLogo(false);
  };

  // License document upload handler
  const handleLicenseFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, licenseIndex: number) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({
        title: 'Invalid file type',
        description: 'Only PDF files are allowed for license documents.',
        variant: 'destructive',
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'License files must be less than 10MB.',
        variant: 'destructive',
      });
      return;
    }

    const licenseId = licenses[licenseIndex]?.id || `temp-${licenseIndex}`;
    setUploadingLicense(licenseId);
    
    try {
      const fileName = `license-${licenseId}-${Date.now()}.pdf`;
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from('certificates')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('certificates')
        .getPublicUrl(filePath);

      const updatedLicenses = [...licenses];
      updatedLicenses[licenseIndex] = {
        ...updatedLicenses[licenseIndex],
        file_url: publicUrl,
        file_path: filePath
      };
      onLicensesChange(updatedLicenses);

      toast({
        title: 'License document uploaded',
        description: 'License document has been successfully uploaded.',
      });
    } catch (error: any) {
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload license document.',
        variant: 'destructive',
      });
    }
    setUploadingLicense(null);
  };

  // Accreditation certificate upload handler
  const handleAccreditationFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, accreditationIndex: number) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({
        title: 'Invalid file type',
        description: 'Only PDF files are allowed for accreditation documents.',
        variant: 'destructive',
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Accreditation files must be less than 10MB.',
        variant: 'destructive',
      });
      return;
    }

    const accreditationId = accreditations[accreditationIndex]?.id || `temp-${accreditationIndex}`;
    setUploadingAccreditation(accreditationId);
    
    try {
      const fileName = `accreditation-${accreditationId}-${Date.now()}.pdf`;
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from('certificates')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('certificates')
        .getPublicUrl(filePath);

      const updatedAccreditations = [...accreditations];
      updatedAccreditations[accreditationIndex] = {
        ...updatedAccreditations[accreditationIndex],
        file_url: publicUrl,
        file_path: filePath
      };
      onAccreditationsChange(updatedAccreditations);

      toast({
        title: 'Accreditation document uploaded',
        description: 'Accreditation document has been successfully uploaded.',
      });
    } catch (error: any) {
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload accreditation document.',
        variant: 'destructive',
      });
    }
    setUploadingAccreditation(null);
  };
  const addLicense = () => {
    const newLicense: License = {
      id: crypto.randomUUID(),
      license_number: '',
      license_type: 'Business License',
      issuing_authority: '',
      status: 'Active'
    };
    onLicensesChange([...licenses, newLicense]);
  };

  const updateLicense = (index: number, field: keyof License, value: string) => {
    const updatedLicenses = [...licenses];
    updatedLicenses[index] = { ...updatedLicenses[index], [field]: value };
    onLicensesChange(updatedLicenses);
  };

  const removeLicense = (index: number) => {
    const updatedLicenses = licenses.filter((_, i) => i !== index);
    onLicensesChange(updatedLicenses);
  };

  const addAccreditation = () => {
    const newAccreditation: Accreditation = {
      id: crypto.randomUUID(),
      accreditation_body: '',
      accreditation_type: 'Certification',
      certificate_number: '',
      status: 'Active'
    };
    onAccreditationsChange([...accreditations, newAccreditation]);
  };

  const updateAccreditation = (index: number, field: keyof Accreditation, value: string) => {
    const updatedAccreditations = [...accreditations];
    updatedAccreditations[index] = { ...updatedAccreditations[index], [field]: value };
    onAccreditationsChange(updatedAccreditations);
  };

  const removeAccreditation = (index: number) => {
    const updatedAccreditations = accreditations.filter((_, i) => i !== index);
    onAccreditationsChange(updatedAccreditations);
  };

  const updateLogoStorage = (field: keyof LogoStorage, value: string) => {
    const updatedStorage = { ...logoStorage, [field]: value };
    
    // Auto-determine storage type
    if (updatedStorage.url && updatedStorage.file_path) {
      updatedStorage.storage_type = 'hybrid';
    } else if (updatedStorage.url) {
      updatedStorage.storage_type = 'external';
    } else if (updatedStorage.file_path) {
      updatedStorage.storage_type = 'local';
    } else {
      updatedStorage.storage_type = 'none';
    }
    
    onLogoStorageChange(updatedStorage);
  };

  return (
    <div className="space-y-6">
      {/* Logo Storage Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileImage className="h-5 w-5" />
            Logo Storage
          </CardTitle>
          <CardDescription>
            Configure logo storage with external URL or local file path
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="logo-url" className="flex items-center gap-2">
                <Link className="h-4 w-4" />
                External URL
              </Label>
              <Input
                id="logo-url"
                value={logoStorage.url || ''}
                onChange={(e) => updateLogoStorage('url', e.target.value)}
                placeholder="https://example.com/logo.png"
              />
            </div>
            <div>
              <Label htmlFor="logo-path" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Local File Path
              </Label>
              <Input
                id="logo-path"
                value={logoStorage.file_path || ''}
                onChange={(e) => updateLogoStorage('file_path', e.target.value)}
                placeholder="/uploads/logos/logo.png"
              />
            </div>
          </div>
          
          {/* File Upload Section */}
          <div className="border-t pt-4">
            <Label className="text-sm font-medium">Upload Logo File</Label>
            <div className="mt-2 flex items-center gap-4">
              <input
                type="file"
                id="logo-upload"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('logo-upload')?.click()}
                disabled={uploadingLogo}
                className="flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
              </Button>
              {logoStorage.url && (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    Logo Available
                  </Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(logoStorage.url, '_blank')}
                    className="flex items-center gap-1 text-xs"
                  >
                    <ExternalLink className="h-3 w-3" />
                    View
                  </Button>
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Supports: PNG, JPG, JPEG, GIF, SVG (max 5MB)
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant={logoStorage.storage_type === 'none' ? 'secondary' : 'default'}>
              Storage Type: {logoStorage.storage_type}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Licenses Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Licenses</span>
            <Button type="button" size="sm" onClick={addLicense} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add License
            </Button>
          </CardTitle>
          <CardDescription>
            Manage business licenses and permits
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {licenses.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No licenses added yet. Click "Add License" to get started.
            </p>
          ) : (
            licenses.map((license, index) => (
              <Card key={license.id || index} className="border-l-4 border-l-primary">
                <CardContent className="pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label>License Number</Label>
                      <Input
                        value={license.license_number}
                        onChange={(e) => updateLicense(index, 'license_number', e.target.value)}
                        placeholder="Enter license number"
                      />
                    </div>
                    <div>
                      <Label>License Type</Label>
                      <Select
                        value={license.license_type}
                        onValueChange={(value) => updateLicense(index, 'license_type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Business License">Business License</SelectItem>
                          <SelectItem value="Operating License">Operating License</SelectItem>
                          <SelectItem value="Professional License">Professional License</SelectItem>
                          <SelectItem value="Health Permit">Health Permit</SelectItem>
                          <SelectItem value="Veterinary License">Veterinary License</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Issuing Authority</Label>
                      <Input
                        value={license.issuing_authority}
                        onChange={(e) => updateLicense(index, 'issuing_authority', e.target.value)}
                        placeholder="Government agency"
                      />
                    </div>
                    <div>
                      <Label>Expiry Date</Label>
                      <Input
                        type="date"
                        value={license.license_expiry_date || ''}
                        onChange={(e) => updateLicense(index, 'license_expiry_date', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Status</Label>
                      <Select
                        value={license.status}
                        onValueChange={(value) => updateLicense(index, 'status', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Expired">Expired</SelectItem>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Suspended">Suspended</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => removeLicense(index)}
                        className="flex items-center gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>

      {/* Accreditations Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Accreditations</span>
            <Button type="button" size="sm" onClick={addAccreditation} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Accreditation
            </Button>
          </CardTitle>
          <CardDescription>
            Manage certifications and accreditations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {accreditations.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No accreditations added yet. Click "Add Accreditation" to get started.
            </p>
          ) : (
            accreditations.map((accreditation, index) => (
              <Card key={accreditation.id || index} className="border-l-4 border-l-secondary">
                <CardContent className="pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label>Accreditation Body</Label>
                      <Input
                        value={accreditation.accreditation_body}
                        onChange={(e) => updateAccreditation(index, 'accreditation_body', e.target.value)}
                        placeholder="Accrediting organization"
                      />
                    </div>
                    <div>
                      <Label>Accreditation Type</Label>
                      <Select
                        value={accreditation.accreditation_type}
                        onValueChange={(value) => updateAccreditation(index, 'accreditation_type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Certification">Certification</SelectItem>
                          <SelectItem value="ISO Certification">ISO Certification</SelectItem>
                          <SelectItem value="Quality Assurance">Quality Assurance</SelectItem>
                          <SelectItem value="Professional Certification">Professional Certification</SelectItem>
                          <SelectItem value="Veterinary Accreditation">Veterinary Accreditation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Certificate Number</Label>
                      <Input
                        value={accreditation.certificate_number}
                        onChange={(e) => updateAccreditation(index, 'certificate_number', e.target.value)}
                        placeholder="Certificate ID"
                      />
                    </div>
                    <div>
                      <Label>Certification Date</Label>
                      <Input
                        type="date"
                        value={accreditation.certification_date || ''}
                        onChange={(e) => updateAccreditation(index, 'certification_date', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Valid Until</Label>
                      <Input
                        type="date"
                        value={accreditation.valid_until || ''}
                        onChange={(e) => updateAccreditation(index, 'valid_until', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Status</Label>
                      <Select
                        value={accreditation.status}
                        onValueChange={(value) => updateAccreditation(index, 'status', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Expired">Expired</SelectItem>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Suspended">Suspended</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => removeAccreditation(index)}
                        className="flex items-center gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ConsolidatedFieldsSection;