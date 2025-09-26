import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Plus, Edit, Eye, MapPin, Users, TrendingUp, Trash2, Save, X } from 'lucide-react';
import { format } from 'date-fns';
import { useLocationCurrency } from '@/shared/hooks/useLocationCurrency';
import { formatCurrency } from '@/lib/currency';

interface Territory {
  id: string;
  territory_name: string;
  territory_code: string;
  description?: string;
  country: string;
  states_provinces?: string[];
  cities?: string[];
  postal_codes?: string[];
  population?: number;
  market_potential?: number;
  assigned_partner_id?: string;
  territory_manager_id?: string;
  coverage_type: string;
  status: string;
  established_date?: string;
  performance_metrics?: any;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface ChannelPartner {
  id: string;
  platform_id: string;
  entity_id: string;
  entity_name: string;
  partner_tier: string;
  partner_status: string;
  partner_notes?: string;
}

const TerritoriesManagementTab = () => {
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [partners, setPartners] = useState<ChannelPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedTerritory, setSelectedTerritory] = useState<Territory | null>(null);
  const [editingTerritory, setEditingTerritory] = useState<Territory | null>(null);
  const { data: locationCurrencyData } = useLocationCurrency();

  const [formData, setFormData] = useState({
    territory_name: '',
    territory_code: '',
    description: '',
    country: '',
    states_provinces: [] as string[],
    cities: [] as string[],
    postal_codes: [] as string[],
    population: 0,
    market_potential: 0,
    assigned_partner_id: '',
    territory_manager_id: '',
    coverage_type: 'exclusive' as 'exclusive' | 'non-exclusive',
    status: 'pending' as 'active' | 'pending' | 'inactive',
    established_date: '',
    notes: ''
  });

  useEffect(() => {
    fetchTerritories();
    fetchPartners();
  }, []);

  const fetchTerritories = async () => {
    try {
      const { data, error } = await supabase
        .rpc('get_cp_territories');

      if (error) throw error;
      setTerritories(data || []);
    } catch (error) {
      console.error('Error fetching territories:', error);
      toast.error('Failed to fetch territories');
    } finally {
      setLoading(false);
    }
  };

  const fetchPartners = async () => {
    try {
      const { data, error } = await supabase
        .rpc('get_cp_partners');

      if (error) throw error;
      console.log('✅ Fetched partners:', data);
      setPartners(data || []);
    } catch (error) {
      console.error('Error fetching partners:', error);
      toast.error('Failed to fetch partners');
    }
  };

  const handleCreate = async () => {
    console.log('🏗️ handleCreate called with formData:', formData);
    try {
      console.log('📝 Creating territory with RPC function');
      
      const { data: territoryId, error } = await supabase
        .rpc('create_cp_territory', {
          p_territory_name: formData.territory_name,
          p_territory_code: formData.territory_code,
          p_description: formData.description || null,
          p_country: formData.country,
          p_states_provinces: formData.states_provinces.length > 0 ? formData.states_provinces : null,
          p_cities: formData.cities.length > 0 ? formData.cities : null,
          p_postal_codes: formData.postal_codes.length > 0 ? formData.postal_codes : null,
          p_population: formData.population || null,
          p_market_potential: formData.market_potential || null,
          p_assigned_partner_id: formData.assigned_partner_id || null,
          p_territory_manager_id: formData.territory_manager_id || null,
          p_coverage_type: formData.coverage_type,
          p_status: formData.status,
          p_established_date: formData.established_date || null,
          p_notes: formData.notes || null
        });

      console.log('📊 RPC result:', { territoryId, error });

      if (error) throw error;

      // Refresh the territories list
      await fetchTerritories();
      setIsCreateModalOpen(false);
      resetForm();
      toast.success('Territory created successfully');
      console.log('✅ Territory created successfully');
    } catch (error) {
      console.error('❌ Error creating territory:', error);
      toast.error('Failed to create territory');
    }
  };

  const handleUpdate = async () => {
    if (!editingTerritory) return;

    try {
      const { data: success, error } = await supabase
        .rpc('update_cp_territory', {
          p_id: editingTerritory.id,
          p_territory_name: formData.territory_name,
          p_territory_code: formData.territory_code,
          p_description: formData.description || null,
          p_country: formData.country,
          p_states_provinces: formData.states_provinces.length > 0 ? formData.states_provinces : null,
          p_cities: formData.cities.length > 0 ? formData.cities : null,
          p_postal_codes: formData.postal_codes.length > 0 ? formData.postal_codes : null,
          p_population: formData.population || null,
          p_market_potential: formData.market_potential || null,
          p_assigned_partner_id: formData.assigned_partner_id || null,
          p_territory_manager_id: formData.territory_manager_id || null,
          p_coverage_type: formData.coverage_type,
          p_status: formData.status,
          p_established_date: formData.established_date || null,
          p_notes: formData.notes || null
        });

      if (error) throw error;

      // Refresh the territories list
      await fetchTerritories();
      setIsEditModalOpen(false);
      setEditingTerritory(null);
      resetForm();
      toast.success('Territory updated successfully');
    } catch (error) {
      console.error('Error updating territory:', error);
      toast.error('Failed to update territory');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { data: success, error } = await supabase
        .rpc('delete_cp_territory', {
          p_id: id
        });

      if (error) throw error;

      // Refresh the territories list
      await fetchTerritories();
      toast.success('Territory deleted successfully');
    } catch (error) {
      console.error('Error deleting territory:', error);
      toast.error('Failed to delete territory');
    }
  };

  const resetForm = () => {
    setFormData({
      territory_name: '',
      territory_code: '',
      description: '',
      country: '',
      states_provinces: [],
      cities: [],
      postal_codes: [],
      population: 0,
      market_potential: 0,
      assigned_partner_id: '',
      territory_manager_id: '',
      coverage_type: 'exclusive' as 'exclusive' | 'non-exclusive',
      status: 'pending' as 'active' | 'pending' | 'inactive',
      established_date: '',
      notes: ''
    });
  };

  const openEditModal = (territory: Territory) => {
    setEditingTerritory(territory);
    setFormData({
      territory_name: territory.territory_name,
      territory_code: territory.territory_code,
      description: territory.description || '',
      country: territory.country,
      states_provinces: territory.states_provinces || [],
      cities: territory.cities || [],
      postal_codes: territory.postal_codes || [],
      population: territory.population || 0,
      market_potential: territory.market_potential || 0,
      assigned_partner_id: territory.assigned_partner_id || '',
      territory_manager_id: territory.territory_manager_id || '',
      coverage_type: (territory.coverage_type === 'non-exclusive' ? 'non-exclusive' : 'exclusive') as 'exclusive' | 'non-exclusive',
      status: (territory.status === 'active' ? 'active' : territory.status === 'inactive' ? 'inactive' : 'pending') as 'active' | 'pending' | 'inactive',
      established_date: territory.established_date || '',
      notes: territory.notes || ''
    });
    setIsEditModalOpen(true);
  };

  const openCreateModal = () => {
    console.log('🚀 Opening create modal');
    resetForm();
    setIsCreateModalOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCoverageColor = (coverage: string) => {
    switch (coverage) {
      case 'exclusive': return 'bg-blue-100 text-blue-800';
      case 'non-exclusive': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCountryCurrency = (countryName: string): string => {
    if (!locationCurrencyData || !countryName) return 'USD';
    
    // Normalize country name for matching
    const normalizedCountry = countryName.toLowerCase().replace(/\s+/g, '');
    
    const countryData = locationCurrencyData.find(item => {
      const normalizedDbCountry = item.country_name?.toLowerCase().replace(/\s+/g, '') || '';
      return normalizedDbCountry === normalizedCountry;
    });
    
    return countryData?.currency_code || 'USD';
  };

  const formatMarketPotential = (amount: number, country: string): string => {
    const currency = getCountryCurrency(country);
    const currencyData = locationCurrencyData?.find(item => item.currency_code === currency);
    
    return formatCurrency(amount, {
      currency,
      language: 'en'
    });
  };

  const addArrayItem = (field: 'states_provinces' | 'cities' | 'postal_codes', value: string) => {
    if (value.trim() && !formData[field].includes(value.trim())) {
      setFormData({
        ...formData,
        [field]: [...formData[field], value.trim()]
      });
    }
  };

  const removeArrayItem = (field: 'states_provinces' | 'cities' | 'postal_codes', index: number) => {
    setFormData({
      ...formData,
      [field]: formData[field].filter((_, i) => i !== index)
    });
  };

  const ArrayInputField = ({ 
    label, 
    field, 
    placeholder 
  }: { 
    label: string; 
    field: 'states_provinces' | 'cities' | 'postal_codes'; 
    placeholder: string;
  }) => {
    const [inputValue, setInputValue] = useState('');

    const handleAdd = () => {
      addArrayItem(field, inputValue);
      setInputValue('');
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAdd();
      }
    };

    return (
      <div className="space-y-2">
        <Label>{label}</Label>
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            className="flex-1"
          />
          <Button
            type="button"
            onClick={handleAdd}
            disabled={!inputValue.trim() || formData[field].includes(inputValue.trim())}
            size="sm"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        {formData[field].length > 0 && (
          <div className="flex flex-wrap gap-2">
            {formData[field].map((item, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                {item}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 w-4 h-4 hover:bg-destructive hover:text-destructive-foreground"
                  onClick={() => removeArrayItem(field, index)}
                >
                  <X className="w-3 h-3" />
                </Button>
              </Badge>
            ))}
          </div>
        )}
      </div>
    );
  };

  const TerritoryForm = React.useCallback(() => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label htmlFor="territory_name">Territory Name *</Label>
        <Input
          id="territory_name"
          value={formData.territory_name}
          onChange={(e) => setFormData({...formData, territory_name: e.target.value})}
          placeholder="Enter territory name"
          required
        />
      </div>
      <div>
        <Label htmlFor="territory_code">Territory Code *</Label>
        <Input
          id="territory_code"
          value={formData.territory_code}
          onChange={(e) => setFormData({...formData, territory_code: e.target.value})}
          placeholder="Enter territory code (e.g., NA-USA-E)"
          required
        />
      </div>
      <div className="md:col-span-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          placeholder="Enter territory description"
        />
      </div>
      <div>
        <Label htmlFor="country">Country *</Label>
        <Input
          id="country"
          value={formData.country}
          onChange={(e) => setFormData({...formData, country: e.target.value})}
          placeholder="Enter country name"
          required
        />
      </div>
      <div>
        <Label htmlFor="coverage_type">Coverage Type</Label>
        <Select value={formData.coverage_type} onValueChange={(value: 'exclusive' | 'non-exclusive') => setFormData({...formData, coverage_type: value})}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="exclusive">Exclusive</SelectItem>
            <SelectItem value="non-exclusive">Non-Exclusive</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="status">Status</Label>
        <Select value={formData.status} onValueChange={(value: 'active' | 'pending' | 'inactive') => setFormData({...formData, status: value})}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="assigned_partner">Assigned Partner</Label>
        <Select value={formData.assigned_partner_id} onValueChange={(value) => setFormData({...formData, assigned_partner_id: value})}>
          <SelectTrigger>
            <SelectValue placeholder="Select a partner" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No partner assigned</SelectItem>
            {partners.map((partner) => (
              <SelectItem key={partner.id} value={partner.id}>
                {partner.platform_id} - {partner.partner_tier} ({partner.partner_status})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="established_date">Established Date</Label>
        <Input
          id="established_date"
          type="date"
          value={formData.established_date}
          onChange={(e) => setFormData({...formData, established_date: e.target.value})}
        />
      </div>
      <div>
        <Label htmlFor="population">Population</Label>
        <Input
          id="population"
          type="number"
          value={formData.population}
          onChange={(e) => setFormData({...formData, population: parseInt(e.target.value) || 0})}
          placeholder="Enter estimated population"
        />
      </div>
        <div>
          <Label htmlFor="market_potential">Market Potential</Label>
          <Input
            id="market_potential"
            type="number"
            step="0.01"
            value={formData.market_potential}
            onChange={(e) => setFormData({...formData, market_potential: parseFloat(e.target.value) || 0})}
            placeholder={`Enter market potential value in ${getCountryCurrency(formData.country)}`}
          />
        </div>
      <div className="md:col-span-2">
        <ArrayInputField
          label="States/Provinces"
          field="states_provinces"
          placeholder="Enter state or province name"
        />
      </div>
      <div className="md:col-span-2">
        <ArrayInputField
          label="Major Cities"
          field="cities"
          placeholder="Enter city name"
        />
      </div>
      <div className="md:col-span-2">
        <ArrayInputField
          label="Postal Codes"
          field="postal_codes"
          placeholder="Enter postal code or range"
        />
      </div>
      <div className="md:col-span-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          placeholder="Enter any additional notes"
        />
      </div>
    </div>
  ), [formData, partners]);

  if (loading) {
    return (
      <Card>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">Loading territories...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Territory Management</h2>
          <p className="text-muted-foreground">
            Manage geographical territories and partner assignments
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4 mr-2" />
          Add Territory
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MapPin className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Territories</p>
                <p className="text-2xl font-bold">{territories.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Territories</p>
                <p className="text-2xl font-bold">{territories.filter(t => t.status === 'active').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Assigned Partners</p>
                <p className="text-2xl font-bold">{territories.filter(t => t.assigned_partner_id).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Market Potential</p>
                <p className="text-2xl font-bold">
                  ${territories.reduce((sum, t) => sum + (t.market_potential || 0), 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Territories Table */}
      <Card>
        <CardHeader>
          <CardTitle>Territories</CardTitle>
          <CardDescription>
            Manage and monitor territory assignments and performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Territory Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Coverage</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Market Potential</TableHead>
                <TableHead>Assigned Partner</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {territories.map((territory) => (
                <TableRow key={territory.id}>
                  <TableCell className="font-medium">{territory.territory_name}</TableCell>
                  <TableCell>{territory.territory_code}</TableCell>
                  <TableCell>{territory.country}</TableCell>
                  <TableCell>
                    <Badge className={getCoverageColor(territory.coverage_type)}>
                      {territory.coverage_type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(territory.status)}>
                      {territory.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {formatMarketPotential(territory.market_potential || 0, territory.country)}
                  </TableCell>
                   <TableCell>
                     {territory.assigned_partner_id ? (
                       <div className="flex flex-col">
                         <span className="font-medium">
                           {partners.find(p => p.id === territory.assigned_partner_id)?.entity_name || 'Unknown Partner'}
                         </span>
                         <span className="text-xs text-muted-foreground">
                           {partners.find(p => p.id === territory.assigned_partner_id)?.platform_id || 'Unknown ID'}
                         </span>
                         <span className="text-xs text-blue-600">
                           {partners.find(p => p.id === territory.assigned_partner_id)?.partner_tier || 'N/A'}
                         </span>
                       </div>
                     ) : (
                       <span className="text-muted-foreground">Unassigned</span>
                     )}
                   </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedTerritory(territory);
                          setIsViewModalOpen(true);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditModal(territory)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(territory.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Territory Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Territory</DialogTitle>
            <DialogDescription>
              Add a new territory to your channel partner program
            </DialogDescription>
          </DialogHeader>
           {TerritoryForm()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreate}
              disabled={!formData.territory_name || !formData.territory_code || !formData.country}
            >
              <Save className="w-4 h-4 mr-2" />
              Create Territory
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Territory Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Territory</DialogTitle>
            <DialogDescription>
              Update territory information and assignments
            </DialogDescription>
          </DialogHeader>
          {TerritoryForm()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate}>
              <Save className="w-4 h-4 mr-2" />
              Update Territory
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Territory Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedTerritory?.territory_name}</DialogTitle>
            <DialogDescription>
              Territory details and performance information
            </DialogDescription>
          </DialogHeader>
          {selectedTerritory && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Territory Code</Label>
                  <p className="font-medium">{selectedTerritory.territory_code}</p>
                </div>
                <div>
                  <Label>Country</Label>
                  <p className="font-medium">{selectedTerritory.country}</p>
                </div>
                <div>
                  <Label>Coverage Type</Label>
                  <Badge className={getCoverageColor(selectedTerritory.coverage_type)}>
                    {selectedTerritory.coverage_type}
                  </Badge>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge className={getStatusColor(selectedTerritory.status)}>
                    {selectedTerritory.status}
                  </Badge>
                </div>
                <div>
                  <Label>Population</Label>
                  <p className="font-medium">{selectedTerritory.population?.toLocaleString() || 'N/A'}</p>
                </div>
                <div>
                  <Label>Market Potential</Label>
                  <p className="font-medium">${(selectedTerritory.market_potential || 0).toLocaleString()}</p>
                </div>
              </div>
              {selectedTerritory.description && (
                <div>
                  <Label>Description</Label>
                  <p className="text-sm text-muted-foreground">{selectedTerritory.description}</p>
                </div>
              )}
              {selectedTerritory.states_provinces && selectedTerritory.states_provinces.length > 0 && (
                <div>
                  <Label>States/Provinces</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedTerritory.states_provinces.map((state, index) => (
                      <Badge key={index} variant="outline">{state}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {selectedTerritory.cities && selectedTerritory.cities.length > 0 && (
                <div>
                  <Label>Major Cities</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedTerritory.cities.map((city, index) => (
                      <Badge key={index} variant="outline">{city}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {selectedTerritory.notes && (
                <div>
                  <Label>Notes</Label>
                  <p className="text-sm text-muted-foreground">{selectedTerritory.notes}</p>
                </div>
              )}
              <div>
                <Label>Created</Label>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(selectedTerritory.created_at), 'PPP')}
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TerritoriesManagementTab;