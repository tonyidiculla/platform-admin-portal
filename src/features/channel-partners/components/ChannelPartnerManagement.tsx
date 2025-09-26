import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Plus, Settings, Users, Building, DollarSign, TrendingUp, RefreshCw, Check, X } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import TerritoriesManagementTab from './TerritoriesManagementTab';

interface ChannelPartner {
  entity_id: string;
  platform_id: string;
  partner_name?: string;
  partner_tier?: 'gold' | 'silver' | 'bronze' | 'standard';
  partner_status: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  territory_coverage?: string[];
  onboarding_status?: string;
  total_sales_amount?: number;
  created_at: string;
  updated_at?: string;
}

const ChannelPartnerManagement = () => {
  const [partners, setPartners] = useState<ChannelPartner[]>([]);
  const [filteredPartners, setFilteredPartners] = useState<ChannelPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchPartners();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [partners, searchTerm, tierFilter, statusFilter]);

  const fetchPartners = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .rpc('get_global_channel_partners');

      if (error) {
        console.error('Error fetching channel partners:', error);
        throw error;
      }

      const formattedPartners: ChannelPartner[] = (data || []).map((partner: any) => ({
        entity_id: partner.entity_id,
        platform_id: partner.partner_code || 'N/A',
        partner_name: partner.partner_name || 'Unknown Partner',
        partner_tier: 'standard' as const,
        partner_status: partner.partner_status || 'pending',
        contact_person: partner.contact_person || 'N/A',
        email: partner.contact_email || '',
        phone: partner.contact_phone || '',
        address: partner.address || '',
        territory_coverage: [],
        onboarding_status: partner.partner_status || 'pending',
        total_sales_amount: 0,
        created_at: partner.created_at || new Date().toISOString(),
        updated_at: partner.updated_at || new Date().toISOString()
      }));
      
      setPartners(formattedPartners);
      setFilteredPartners(formattedPartners);
      console.log('Loaded channel partners from backend:', formattedPartners.length);
    } catch (error) {
      console.error('Error fetching partners:', error);
      toast.error('Failed to load channel partners');
      setPartners([]);
      setFilteredPartners([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = partners;

    if (searchTerm) {
      filtered = filtered.filter(partner =>
        (partner.partner_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        partner.platform_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (partner.contact_person || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (tierFilter !== 'all') {
      filtered = filtered.filter(partner => partner.partner_tier === tierFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(partner => partner.partner_status === statusFilter);
    }

    setFilteredPartners(filtered);
  };

  const getTierBadgeColor = (tier: string) => {
    switch (tier) {
      case 'gold': return 'bg-yellow-100 text-yellow-800';
      case 'silver': return 'bg-gray-100 text-gray-800';
      case 'bronze': return 'bg-orange-100 text-orange-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleViewDetails = (partner: ChannelPartner) => {
    toast.info(`Viewing details for ${partner.partner_name}`);
  };

  const handleApprove = (partner: ChannelPartner) => {
    toast.success(`${partner.partner_name} has been approved`);
  };

  const handleDisapprove = (partner: ChannelPartner) => {
    toast.error(`${partner.partner_name} has been disapproved`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading channel partners...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Channel Partner Management</h1>
          <p className="text-muted-foreground">Manage your channel partners and territories</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Partners</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{partners.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Partners</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {partners.filter(p => p.partner_status === 'active').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${partners.reduce((sum, p) => sum + (p.total_sales_amount || 0), 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Performance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87%</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Partners Overview</TabsTrigger>
          <TabsTrigger value="territories">Territory Management</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="search">Search</Label>
                  <Input
                    id="search"
                    placeholder="Search partners..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="tier-filter">Partner Tier</Label>
                  <Select value={tierFilter} onValueChange={setTierFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All tiers" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tiers</SelectItem>
                      <SelectItem value="gold">Gold</SelectItem>
                      <SelectItem value="silver">Silver</SelectItem>
                      <SelectItem value="bronze">Bronze</SelectItem>
                      <SelectItem value="standard">Standard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="status-filter">Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Partners Table */}
          <Card>
            <CardHeader>
              <CardTitle>Channel Partners ({filteredPartners.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Partner</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Territory</TableHead>
                    <TableHead>Sales</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                   {filteredPartners.length === 0 ? (
                     <TableRow>
                       <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                         No channel partners found
                       </TableCell>
                     </TableRow>
                   ) : (
                     filteredPartners.map((partner) => (
                       <TableRow key={partner.entity_id}>
                         <TableCell>
                           <div>
                             <div className="font-medium">{partner.partner_name || 'Unknown Partner'}</div>
                             <div className="text-sm text-muted-foreground">{partner.contact_person || 'N/A'}</div>
                        </div>
                       </TableCell>
                        <TableCell>
                          <Badge variant="outline">{partner.platform_id}</Badge>
                        </TableCell>
                       <TableCell>
                         <Badge className={getTierBadgeColor(partner.partner_tier || 'standard')}>
                           {partner.partner_tier || 'standard'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadgeColor(partner.partner_status)}>
                          {partner.partner_status}
                        </Badge>
                      </TableCell>
                       <TableCell>
                         <div className="text-sm">
                           <div>{partner.email || 'N/A'}</div>
                           <div className="text-muted-foreground">{partner.phone || 'N/A'}</div>
                         </div>
                       </TableCell>
                       <TableCell>
                         <div className="flex flex-wrap gap-1">
                           {(partner.territory_coverage || []).map((territory, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {territory}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          ${(partner.total_sales_amount || 0).toLocaleString()}
                        </div>
                      </TableCell>
                       <TableCell>
                         <DropdownMenu>
                           <DropdownMenuTrigger asChild>
                             <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                               <Settings className="h-4 w-4" />
                             </Button>
                           </DropdownMenuTrigger>
                           <DropdownMenuContent align="end" className="bg-background border shadow-lg">
                             <DropdownMenuItem onClick={() => handleViewDetails(partner)}>
                               View Details
                             </DropdownMenuItem>
                             <DropdownMenuItem onClick={() => handleApprove(partner)} className="text-green-600">
                               <Check className="h-4 w-4 mr-2" />
                               Approve
                             </DropdownMenuItem>
                             <DropdownMenuItem onClick={() => handleDisapprove(partner)} className="text-red-600">
                               <X className="h-4 w-4 mr-2" />
                               Disapprove
                             </DropdownMenuItem>
                           </DropdownMenuContent>
                         </DropdownMenu>
                       </TableCell>
                     </TableRow>
                   ))
                   )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="territories">
          <TerritoriesManagementTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ChannelPartnerManagement;