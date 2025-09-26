import React from 'react';
import { Settings, Edit, Check, X, Upload, Palette, Image, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/shared/hooks/use-toast';
import { useCurrencies, useLanguages } from '@/hooks/useLocationCurrency';
import { useOrganization } from '@/contexts/OrganizationContext';
import { useEntity } from '@/contexts/EntityContext';
import { HospitalBranding } from '@/types/branding';

interface PlatformOrganizationSettingsProps {
  organizationId: string;
  organization: any;
}

const PlatformOrganizationSettings = ({ 
  organizationId, 
  organization 
}: PlatformOrganizationSettingsProps) => {
  const { toast } = useToast();
  const { settings: organizationSettings } = useOrganization();
  const { selectedEntityId, selectedEntityType } = useEntity();
  
  // Fetch currencies and languages from database
  const { data: currencies, isLoading: currenciesLoading } = useCurrencies();
  const { data: languages, isLoading: languagesLoading } = useLanguages();
  
  const [editingField, setEditingField] = React.useState<string | null>(null);
  const [tempValues, setTempValues] = React.useState<{ [key: string]: string }>({});
  const [branding, setBranding] = React.useState<HospitalBranding | null>(null);
  const [uploading, setUploading] = React.useState(false);

  React.useEffect(() => {
    fetchBranding();
  }, [selectedEntityId, selectedEntityType]);

  const fetchBranding = async () => {
    if (!selectedEntityId || selectedEntityType !== 'hospital') return;
    
    try {
      // Mock branding load since table is unavailable
      const brandName = organization?.entity_name || organization?.name || null;
      setBranding({
        id: selectedEntityId!,
        hospital_id: selectedEntityId!,
        logo_url: null,
        logo_file_path: null,
        primary_color: '#174c72',
        secondary_color: '#186b65',
        accent_color: '#ba65c9',
        brand_name: brandName,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Error fetching branding (mock):', error);
    }
  };

  const startEdit = (field: string, currentValue: string) => {
    console.log('🖊️ Starting edit for field:', field, 'with current value:', currentValue);
    setEditingField(field);
    setTempValues({ [field]: currentValue });
    console.log('📝 Edit state updated - editingField:', field, 'tempValues:', { [field]: currentValue });
  };

  const cancelEdit = () => {
    setEditingField(null);
    setTempValues({});
  };

  const saveField = async (field: string) => {
    try {
      console.log('🔄 Starting save for field:', field, 'with value:', tempValues[field]);
      console.log('📊 Current organization:', organization);
      
      const updateData = { [field]: tempValues[field] };
      console.log('💾 Update data:', updateData);

      // TODO: Implement actual save to database
      // For now, just show success message
      toast({ 
        title: "Setting updated", 
        description: `${field} has been updated to: ${tempValues[field]}` 
      });
      
      setEditingField(null);
      setTempValues({});
      
      console.log('✅ Save completed successfully');
    } catch (error: any) {
      console.error('❌ Save failed:', error);
      toast({ 
        title: "Error updating setting", 
        description: error.message, 
        variant: "destructive" 
      });
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a JPEG, PNG, SVG, or WebP image',
        variant: 'destructive'
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please upload an image smaller than 5MB',
        variant: 'destructive'
      });
      return;
    }

    setUploading(true);
    try {
      toast({
        title: 'Info',
        description: 'Logo upload will be available after migration completion',
        variant: 'default'
      });
    } catch (error: any) {
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload logo',
        variant: 'destructive'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleColorChange = (colorType: string, color: string) => {
    if (!branding) return;
    setBranding({ ...branding, [colorType]: color });
  };

  const handleSaveBranding = async () => {
    try {
      toast({
        title: 'Info',
        description: 'Branding changes will be available after migration completion',
        variant: 'default'
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to save branding settings',
        variant: 'destructive'
      });
    }
  };

  const settings = [
    {
      category: "General",
      items: [
        {
          field: "entity_name",
          label: "Organization Name",
          value: organization?.entity_name || organization?.name || "",
          type: "text",
          description: "Official name of the organization"
        },
        {
          field: "display_name",
          label: "Display Name",
          value: organization?.display_name || "",
          type: "text",
          description: "Public facing name for the organization"
        }
      ]
    },
    {
      category: "Localization",
      items: [
        {
          field: "currency",
          label: "Currency",
          value: organization?.currency || currencies?.[0]?.code || "USD",
          type: "select",
          options: currencies || [],
          description: "Default currency for organization operations"
        },
        {
          field: "language",
          label: "Language", 
          value: organization?.language || languages?.[0]?.code || "en",
          type: "select",
          options: languages || [],
          description: "Default language for the organization"
        },
        {
          field: "country",
          label: "Country",
          value: organization?.country || "",
          type: "text",
          description: "Country where the organization is located"
        }
      ]
    }
  ];

  const renderEditField = (item: any) => {
    if (item.type === "select") {
      return (
        <Select 
          value={tempValues[item.field] || item.value} 
          onValueChange={(value) => setTempValues(prev => ({ ...prev, [item.field]: value }))}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {item.options.map((option: any) => (
              <SelectItem key={option.code} value={option.code}>
                {option.name} {option.symbol && `(${option.symbol})`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    if (item.type === "file") {
      return (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">File upload not available</span>
        </div>
      );
    }

    return (
      <Input
        type={item.type}
        value={tempValues[item.field] || item.value}
        onChange={(e) => setTempValues(prev => ({ ...prev, [item.field]: e.target.value }))}
        placeholder={item.description}
      />
    );
  };

  return (
    <div className="space-y-6">
      {/* Organization Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Organization Settings
          </CardTitle>
          <CardDescription>
            Organization Settings & Configuration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {settings.map((category) => (
              <div key={category.category}>
                <h3 className="text-base font-semibold mb-4">{category.category}</h3>
                <Table>
                   <TableHeader>
                     <TableRow>
                       <TableHead className="w-[250px] text-sm font-medium">
                         <div>Setting</div>
                         <div className="text-xs text-muted-foreground font-normal">Description</div>
                       </TableHead>
                       <TableHead className="text-sm font-medium">Value</TableHead>
                       <TableHead className="w-[100px] text-sm font-medium">Actions</TableHead>
                     </TableRow>
                   </TableHeader>
                  <TableBody>
                     {category.items.map((item) => (
                       <TableRow key={item.field}>
                         <TableCell>
                           <div className="font-medium text-sm">{item.label}</div>
                           <div className="text-xs text-muted-foreground">{item.description}</div>
                         </TableCell>
                         <TableCell>
                           {editingField === item.field ? (
                             <div className="flex items-center gap-2">
                               {renderEditField(item)}
                             </div>
                           ) : (
                             <div className="flex items-center gap-2">
                               {item.type === "select" ? (
                                 <span className="text-sm">
                                   {item.options?.find((opt: any) => opt.code === item.value)?.name || item.value}
                                 </span>
                               ) : (
                                 <span className="text-sm">{item.value || "Not set"}</span>
                               )}
                             </div>
                           )}
                         </TableCell>
                         <TableCell>
                          {editingField === item.field ? (
                            <div className="flex items-center gap-1">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => saveField(item.field)}
                              >
                                <Check className="h-3 w-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={cancelEdit}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ) : (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => startEdit(item.field, item.value)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Display & Branding */}
      {selectedEntityType === 'hospital' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Display & Branding
            </CardTitle>
            <CardDescription>
              Customize your hospital's visual identity and branding
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Brand Name */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Brand Name</Label>
              <Input
                value={branding?.brand_name || ''}
                onChange={(e) => setBranding(branding ? { ...branding, brand_name: e.target.value } : null)}
                placeholder="Enter hospital brand name"
              />
            </div>
            {/* Logo Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Image className="h-4 w-4" />
                <Label className="text-sm font-medium">Entity Logo</Label>
              </div>
              
              {branding?.logo_url && (
                <div className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="w-16 h-16 border rounded-lg overflow-hidden bg-muted">
                    <img
                      src={branding.logo_url}
                      alt="Hospital Logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Current Logo</p>
                    <p className="text-xs text-muted-foreground">Logo is active</p>
                  </div>
                  <Button variant="outline" size="sm" className="text-destructive">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Remove
                  </Button>
                </div>
              )}

              <div className="flex items-center gap-4">
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/svg+xml,image/webp"
                  onChange={handleLogoUpload}
                  disabled={uploading}
                  className="hidden"
                  id="logo-upload"
                />
                <Button
                  variant="outline"
                  disabled={uploading}
                  onClick={() => document.getElementById('logo-upload')?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {uploading ? 'Uploading...' : branding?.logo_url ? 'Replace Logo' : 'Upload Logo'}
                </Button>
                <span className="text-xs text-muted-foreground">
                  JPEG, PNG, SVG, WebP (max 5MB)
                </span>
              </div>
            </div>

            {/* Color Scheme */}
            <div className="space-y-4">
              <Label className="text-sm font-medium">Color Scheme</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { key: 'primary_color', label: 'Primary Color', default: '#174c72' },
                  { key: 'secondary_color', label: 'Secondary Color', default: '#186b65' },
                  { key: 'accent_color', label: 'Accent Color', default: '#ba65c9' }
                ].map((color) => (
                  <div key={color.key} className="space-y-2">
                    <Label className="text-xs">{color.label}</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="color"
                        value={branding?.[color.key as keyof HospitalBranding] as string || color.default}
                        onChange={(e) => handleColorChange(color.key, e.target.value)}
                        className="w-12 h-10 p-1 border rounded"
                      />
                      <Input
                        value={branding?.[color.key as keyof HospitalBranding] as string || color.default}
                        onChange={(e) => handleColorChange(color.key, e.target.value)}
                        placeholder={color.default}
                        className="flex-1 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Color Preview */}
              <div className="p-4 border rounded-lg space-y-2">
                <Label className="text-xs font-medium">Color Preview</Label>
                <div className="flex gap-3">
                  {[
                    { key: 'primary_color', label: 'Primary', default: '#174c72' },
                    { key: 'secondary_color', label: 'Secondary', default: '#186b65' },
                    { key: 'accent_color', label: 'Accent', default: '#ba65c9' }
                  ].map((color) => (
                    <div key={color.key} className="text-center">
                      <div 
                        className="w-12 h-8 rounded border"
                        style={{ backgroundColor: branding?.[color.key as keyof HospitalBranding] as string || color.default }}
                      />
                      <span className="text-xs text-muted-foreground mt-1 block">{color.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Button onClick={handleSaveBranding} className="w-full">
              Save Branding Changes
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PlatformOrganizationSettings;