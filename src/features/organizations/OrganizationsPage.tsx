import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building, Plus, Search, Users, Hospital, Store, Edit, Trash2, Eye, MapPin, Mail, Phone, Globe, Calendar, CheckCircle, XCircle, Power, PowerOff, Check, X, UserX, Settings, Clock, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";

import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Helper function to get entity type abbreviation
const getEntityTypeAbbreviation = (entityType: string) => {
  const typeMap: Record<string, string> = {
    'organization': 'ORG',
    'channel_partner': 'CHP',
    'hospital': 'HSP',
    'estore': 'EST',
    'store': 'RST',
    'system_management': 'SYS'
  };
  return typeMap[entityType] || entityType.toUpperCase();
};


interface Organization {
  entity_id: string;
  entity_name: string;
  entity_type: string;
  entity_platform_id: string;
  display_name?: string;
  description?: string;
  admin_user_id?: string;
  logo_url?: string;
  primary_color?: string;
  accent_color?: string;
  address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  phone?: string;
  email?: string;
  website?: string;
  contact_person?: string;
  assigned_manager_id?: string;
  assigned_manager_contact?: string;
  currency?: string;
  language?: string;
  vat_gst_number?: string;
  emergency_contact_number?: string;
  notes?: string;
  organization_type?: string;
  regulation_status?: string;
  business_registration_number?: string;
  license_number?: string;
  license_expiry_date?: string;
  vat_gst_registration?: string;
  certificate_of_incorporation_url?: string;
  registration_document_url?: string;
  certificate_files?: any;
  incorporation_date?: string;
  certification_date?: string;
  accreditation_body?: string;
  billing_email?: string;
  subscription_status?: string;
  subscription_tier?: string;
  subscription_end?: string;
  max_users?: number;
  max_hospitals?: number;
  is_active: string; // 'active' | 'inactive' | 'pending' | 'suspended'
  created_at: string;
  updated_at: string;
  channel_partner_status?: string;
  // Parent organization reference
  organization_id?: string;
  organization_platform_id?: string;
  // Soft delete fields
  deleted_at?: string | null;
  deleted_by?: string | null;
  deletion_reason?: string | null;
}

const PlatformOrganizations = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [managingOrg, setManagingOrg] = useState<Organization | null>(null);
  const [deletingOrg, setDeletingOrg] = useState<Organization | null>(null);
  const [deletionReason, setDeletionReason] = useState("");
  const [showDeletedEntities, setShowDeletedEntities] = useState(false);
  const [assignMeAsManager, setAssignMeAsManager] = useState(false);
  const queryClient = useQueryClient();

  // Get current user
  const { data: currentUser } = useQuery({
    queryKey: ['current-user'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      return user;
    }
  });

  // Fetch all user profiles for manager assignment
  const { data: userProfiles = [] } = useQuery({
    queryKey: ['user-profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('global.profiles')
        .select('user_id, first_name, last_name, email')
        .eq('is_active', 'active')
        .order('first_name', { ascending: true });
      
      if (error) {
        console.error('Error fetching user profiles:', error);
        return [];
      }
      
      return data || [];
    }
  });

  // Fetch all entities (organizations, hospitals, stores, etc.)
  const { data: organizations = [], isLoading, error } = useQuery({
    queryKey: ['platform-entities', showDeletedEntities],
    queryFn: async () => {
      console.log('🔍 Fetching organizations using CRUD function...');
      
      const { data, error } = await supabase.rpc('crud_entity_master_l01_function', {
        operation: 'READ'
      });

      console.log('📊 CRUD function result:', { data, error, count: data?.data?.length });

      if (error) {
        console.error('❌ RPC crud_entity_master_l01_function error:', error);
        throw error;
      }
      
      if (!data) {
        console.warn('⚠️ No data returned from crud_entity_master_l01_function');
        return [];
      }
      
      // Extract the entities array from the CRUD function response
      const entities = data?.data || [];
      
      // Map the data to match the expected Organization interface
      return entities?.map(entity => ({
        entity_id: entity.entity_id || entity.id,
        entity_name: entity.entity_name || '',
        entity_type: entity.entity_type || '',
        entity_platform_id: entity.entity_platform_id || '',
        display_name: entity.display_name || entity.entity_name || '',
        description: entity.description || '',
        address: entity.address || '',
        city: entity.city || '',
        state: entity.state || '',
        postal_code: entity.postal_code || '',
        country: entity.country || '',
        phone: entity.phone || '',
        email: entity.email || '',
        website: entity.website || '',
        contact_person: entity.contact_person || '',
        assigned_manager_id: entity.assigned_manager_id || '',
        assigned_manager_contact: entity.assigned_manager_contact || '',
        currency: entity.currency || '',
        language: entity.language || '',
        vat_gst_number: entity.vat_gst_number || '',
        emergency_contact_number: entity.emergency_contact_number || '',
        notes: entity.notes || '',
        business_registration_number: entity.business_registration_number || '',
        billing_email: entity.billing_email || entity.email || '',
        primary_color: entity.primary_color || '',
        accent_color: entity.accent_color || '',
        incorporation_date: entity.incorporation_date || '',
        is_active: entity.is_active || 'inactive',
        created_at: entity.created_at,
        updated_at: entity.updated_at,
        organization_id: entity.organization_id || '',
        organization_platform_id: entity.organization_platform_id || ''
      })) || [];
    }
  });

  if (error) {
    console.error('Query error:', error);
  }

  const filteredOrganizations = organizations.filter(org => {
    // Filter out deleted entities unless explicitly showing them
    if (!showDeletedEntities && org.deleted_at) return false;
    if (showDeletedEntities && !org.deleted_at) return false;
    
    const matchesSearch = (org.entity_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (org.entity_platform_id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (org.entity_type || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (org.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "active" && org.is_active === 'active') ||
      (statusFilter === "inactive" && org.is_active === 'inactive');
    
    return matchesSearch && matchesStatus;
  });


  // Update organization mutation
  const updateOrgMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Organization> & { id: string }) => {
      const { data, error } = await supabase
        .rpc('update_global_organization_entity', {
          p_entity_id: id,
          p_entity_name: updates.entity_name,
          p_billing_email: updates.billing_email,
          p_country: updates.country,
          p_entity_type: updates.entity_type,
          p_address: updates.address,
          p_city: updates.city,
          p_state: updates.state,
          p_postal_code: updates.postal_code,
          p_phone: updates.phone,
          p_email: updates.email,
          p_website: updates.website,
          p_contact_person: updates.contact_person,
          p_assigned_manager_id: updates.assigned_manager_id,
          p_assigned_manager_contact: updates.assigned_manager_contact,
          p_currency: updates.currency,
          p_language: updates.language,
          p_vat_gst_number: updates.vat_gst_number,
          p_emergency_contact_number: updates.emergency_contact_number,
          p_notes: updates.notes,
          p_description: updates.description,
          p_is_active: updates.is_active
        });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platform-entities'] });
      setEditingOrg(null);
      toast.success("Organization updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update organization: ${error.message}`);
    }
  });

  // Soft delete organization mutation
  const deleteOrgMutation = useMutation({
    mutationFn: async ({ id, reason, entityType }: { id: string; reason: string; entityType: string }) => {
      const { data, error } = await supabase
        .rpc('delete_entity', {
          p_entity_id: id,
          p_entity_type: entityType
        });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platform-entities'] });
      setDeletingOrg(null);
      setDeletionReason("");
      toast.success("Organization soft deleted successfully");
    },
    onError: (error) => {
      toast.error(`Failed to delete organization: ${error.message}`);
    }
  });

  // Fetch all channel partner statuses (handle missing table gracefully)
  const { data: channelPartners = [] } = useQuery({
    queryKey: ['channel-partners'],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('cp.cp_master_l02')
          .select('entity_id, partner_status');
        
        if (error) return [];
        return data || [];
      } catch (error) {
        console.warn('Channel partners table not found:', error);
        return [];
      }
    }
  });

  // Channel partner approval mutation
  const approveChannelPartnerMutation = useMutation({
    mutationFn: async ({ partnerId, approved }: { partnerId: string; approved: boolean }) => {
      const newStatus = approved ? 'active' : 'suspended';
      
      const { error } = await supabase
        .from('cp.cp_master_l02')
        .update({ partner_status: newStatus })
        .eq('entity_id', partnerId);
      
      if (error) throw error;
    },
    onSuccess: (_, { approved }) => {
      queryClient.invalidateQueries({ queryKey: ['platform-entities'] });
      queryClient.invalidateQueries({ queryKey: ['channel-partners'] });
      toast.success(`Channel partner ${approved ? 'approved' : 'rejected'} successfully`);
    },
    onError: (error) => {
      toast.error(`Failed to update channel partner status: ${error.message}`);
    }
  });


  // Quick toggle active status
  const toggleActiveStatus = async (org: Organization) => {
    try {
      // Determine new status based on current is_active state
      const newStatus = org.is_active === 'active' ? 'inactive' : 'active';
      
      console.log('🔄 Toggling status for entity:', {
        entity_id: org.entity_id,
        current_status: org.is_active,
        new_status: newStatus,
        org_name: org.entity_name
      });
      
      const { data, error } = await supabase.rpc('toggle_entity_status', {
        p_entity_id: org.entity_id,
        p_new_status: newStatus
      });
      
      console.log('🔄 RPC response:', { data, error, success: data === true });
      
      if (error) {
        console.error('❌ Toggle status error:', error);
        toast.error(`Failed to toggle status: ${error.message}`);
        return;
      }
      
      if (data !== true) {
        console.warn('⚠️ Toggle operation did not affect any rows');
        toast.error('Entity not found or update failed');
        return;
      }
      
      // Invalidate queries to refresh data
      console.log('♻️ Invalidating queries to refresh data');
      await queryClient.invalidateQueries({ queryKey: ['platform-entities'] });
      
      toast.success(`Organization ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
      
    } catch (error: any) {
      console.error('💥 Toggle status exception:', error);
      toast.error(`Failed to toggle status: ${error.message || 'Unknown error'}`);
    }
  };

  // Revoke access mutation
  const revokeAccessMutation = useMutation({
    mutationFn: async (org: Organization) => {
      console.log('🚫 Revoking access for entity:', {
        entity_id: org.entity_id,
        org_name: org.entity_name,
        current_status: org.is_active
      });

      // Deactivate the organization
      const { data: orgData, error: orgError } = await supabase.rpc('toggle_entity_status', {
        p_entity_id: org.entity_id,
        p_new_status: 'inactive'
      });
      
      console.log('🚫 RPC response for revoke:', { orgData, orgError, success: orgData === true });
      if (orgError) {
        console.error('❌ Revoke error:', orgError);
        throw orgError;
      }
      
      if (orgData !== true) {
        console.warn('⚠️ Revoke operation did not affect any rows');
        throw new Error('Failed to revoke organization access - entity not found');
      }
      
      // Deactivate all user role assignments for this organization
      console.log('🔄 Deactivating user role assignments for organization:', org.entity_id);
      const { error: roleError } = await supabase
        .from('global_user_role_assignments')
        .update({ is_active: false })
        .eq('hospital_id', org.entity_id);
      
      if (roleError) {
        console.error('❌ Role deactivation error:', roleError);
        throw roleError;
      }
      
      console.log('✅ Successfully revoked organization access');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platform-entities'] });
      toast.success("Organization access revoked successfully");
    },
    onError: (error) => {
      toast.error(`Failed to revoke access: ${error.message}`);
    }
  });


  const handleUpdateOrganization = (event: React.FormEvent<HTMLFormElement>) => {
    if (!editingOrg) return;
    
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    // Handle assigned_manager_contact special case
    const managerContact = formData.get('assigned_manager_contact') as string;
    const assignedManagerContact = managerContact === 'none' ? undefined : managerContact;
    
    const updates = {
      id: editingOrg.entity_id,
      entity_name: formData.get('name') as string,
      billing_email: formData.get('billing_email') as string || formData.get('email') as string, // Use contact email if billing email not provided
      country: formData.get('country') as string,
      entity_type: editingOrg.entity_type, // Don't allow changing entity type
      address: formData.get('address') as string || undefined,
      postal_code: formData.get('postal_code') as string || undefined,
      city: formData.get('city') as string || undefined,
      state: formData.get('state') as string || undefined,
      phone: formData.get('phone') as string || undefined,
      email: formData.get('email') as string,
      website: formData.get('website') as string || undefined,
      contact_person: formData.get('contact_person') as string || undefined,
      assigned_manager_id: formData.get('assigned_manager_id') as string || undefined,
      assigned_manager_contact: assignedManagerContact,
      currency: formData.get('currency') as string || undefined,
      language: formData.get('language') as string || undefined,
      vat_gst_number: formData.get('vat_gst_number') as string || undefined,
      emergency_contact_number: formData.get('emergency_contact_number') as string || undefined,
      notes: formData.get('notes') as string || undefined,
      description: formData.get('description') as string || undefined,
      is_active: formData.get('is_active') as string
    };

    updateOrgMutation.mutate(updates);
  };

  const OrganizationForm = ({ organization, onSubmit, isSubmitting }: {
    organization?: Organization;
    onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
    isSubmitting: boolean;
  }) => (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Entity Name *</Label>
          <Input
            id="name"
            name="name"
            defaultValue={organization?.entity_name}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="entity_type">Entity Type *</Label>
          {organization ? (
            <Input
              id="entity_type"
              name="entity_type"
              value={organization?.entity_type}
              disabled
              className="bg-muted"
            />
          ) : (
            <Select name="entity_type" defaultValue="organization">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="organization">Organization</SelectItem>
                <SelectItem value="hospital">Hospital</SelectItem>
                <SelectItem value="store">Store</SelectItem>
                <SelectItem value="estore">E-store</SelectItem>
                <SelectItem value="platform_management">Platform Management</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Contact Email *</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={organization?.email}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="billing_email">Billing Email</Label>
          <Input
            id="billing_email"
            name="billing_email"
            type="email"
            defaultValue={organization?.billing_email}
            placeholder="Leave blank to use contact email"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            name="phone"
            defaultValue={organization?.phone}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="emergency_contact_number">Emergency Contact</Label>
          <Input
            id="emergency_contact_number"
            name="emergency_contact_number"
            defaultValue={organization?.emergency_contact_number}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          name="address"
          defaultValue={organization?.address}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">        
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            name="city"
            defaultValue={organization?.city}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="state">State/Province</Label>
          <Input
            id="state"
            name="state"
            defaultValue={organization?.state}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="postal_code">Postal Code</Label>
          <Input
            id="postal_code"
            name="postal_code"
            defaultValue={organization?.postal_code}
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="country">Country *</Label>
          <Input
            id="country"
            name="country"
            defaultValue={organization?.country || 'United States'}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            name="website"
            defaultValue={organization?.website}
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contact_person">Contact Person</Label>
          <Input
            id="contact_person"
            name="contact_person"
            defaultValue={organization?.contact_person}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="assigned_manager_id">Assigned Manager ID</Label>
          <Input
            id="assigned_manager_id"
            name="assigned_manager_id"
            defaultValue={organization?.assigned_manager_id}
            placeholder="Enter manager ID"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="assigned_manager_contact">Assigned Manager Contact</Label>
          <Select name="assigned_manager_contact" defaultValue={organization?.assigned_manager_contact || "none"}>
            <SelectTrigger>
              <SelectValue placeholder="Select a manager" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No manager assigned</SelectItem>
              {userProfiles && userProfiles.length > 0 ? (
                userProfiles.map((profile) => (
                  <SelectItem key={profile.user_id} value={profile.user_id}>
                    {profile.first_name} {profile.last_name} ({profile.email})
                  </SelectItem>
                ))
              ) : (
                <SelectItem value="loading" disabled>Loading user profiles...</SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="vat_gst_number">VAT/GST Number</Label>
          <Input
            id="vat_gst_number"
            name="vat_gst_number"
            defaultValue={organization?.vat_gst_number}
          />
        </div>
      </div>

      {/* Assign me as org manager checkbox */}
      <div className="flex items-center space-x-2">
        <Checkbox
          id="assign_me_as_manager"
          checked={assignMeAsManager}
          onCheckedChange={(checked) => {
            setAssignMeAsManager(checked as boolean);
            if (checked && currentUser && userProfiles && userProfiles.length > 0) {
              // Find current user in profiles and auto-select them
              const currentUserProfile = userProfiles.find(profile => profile.email === currentUser.email);
              if (currentUserProfile) {
                const select = document.querySelector('[name="assigned_manager_contact"]') as HTMLSelectElement;
                if (select) {
                  select.value = currentUserProfile.user_id;
                  // Trigger change event
                  select.dispatchEvent(new Event('change', { bubbles: true }));
                }
              }
            } else if (!checked) {
              // Reset to "none" when unchecked
              const select = document.querySelector('[name="assigned_manager_contact"]') as HTMLSelectElement;
              if (select) {
                select.value = "none";
                select.dispatchEvent(new Event('change', { bubbles: true }));
              }
            }
          }}
        />
        <Label htmlFor="assign_me_as_manager" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          Assign me as organization manager
        </Label>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="currency">Currency</Label>
          <Input
            id="currency"
            name="currency"
            defaultValue={organization?.currency || 'USD'}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="language">Language</Label>
          <Input
            id="language"
            name="language"
            defaultValue={organization?.language || 'en'}
          />
        </div>
      </div>

      {organization && (
        <div className="space-y-2">
          <Label htmlFor="is_active">Status</Label>
          <Select name="is_active" defaultValue={organization.is_active}>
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
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          defaultValue={organization?.notes}
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={organization?.description}
          rows={3}
        />
      </div>

      <DialogFooter>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : organization ? 'Update' : 'Create'} Organization
        </Button>
      </DialogFooter>
    </form>
  );

  return (
    <div className="min-h-screen bg-background">      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Organizations & Entities</h1>
            <p className="text-muted-foreground mt-1">Manage all organizations, hospitals, stores, and entities</p>
          </div>
        </div>
        
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search organizations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-80"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={(value: "all" | "active" | "inactive") => setStatusFilter(value)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active Only</SelectItem>
                <SelectItem value="inactive">Inactive Only</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant={showDeletedEntities ? "default" : "outline"}
              onClick={() => setShowDeletedEntities(!showDeletedEntities)}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              {showDeletedEntities ? "Show Active" : "Show Deleted"}
            </Button>
          </div>
        </div>

        {/* Organizations Table */}
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entity</TableHead>
                <TableHead>Type</TableHead>
                
                <TableHead>Parent Organization</TableHead>
                <TableHead>Contact Person & Email</TableHead>
                <TableHead>State, Country</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 bg-muted rounded animate-pulse" />
                        <div className="h-4 bg-muted rounded w-32 animate-pulse" />
                      </div>
                    </TableCell>
                    <TableCell><div className="h-4 bg-muted rounded w-20 animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded w-40 animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded w-32 animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded w-24 animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded w-16 animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded w-20 animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded w-20 animate-pulse" /></TableCell>
                  </TableRow>
                ))
              ) : filteredOrganizations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <div className="flex flex-col items-center">
                      <Building className="h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium mb-2">No organizations found</h3>
                      <p className="text-sm text-muted-foreground">
                        {searchTerm ? "Try adjusting your search criteria" : "No organizations are available to display"}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrganizations.map((org) => {
                   const getParentOrganization = (org: Organization) => {
                     if (!org.organization_platform_id) return null;
                     
                     // Find parent organization using organization_platform_id
                     const parent = organizations.find(parent => 
                       parent.entity_platform_id === org.organization_platform_id &&
                       parent.entity_id !== org.entity_id // Prevent self-reference
                     );
                    
                     // Debug logging for First Test and FURFIELD specifically
                     if (org.entity_name === "First Test" || org.entity_name === "FURFIELD") {
                       console.log(`${org.entity_name} debug:`, {
                         entityType: org.entity_type,
                         orgPlatformId: org.organization_platform_id,
                         foundParent: parent,
                         parentName: parent?.entity_name,
                         allOrgs: organizations.map(o => ({ name: o.entity_name, entity_id: o.entity_id, platform_id: o.entity_platform_id, type: o.entity_type }))
                       });
                     }
                    
                    return parent;
                  };
                  
                  const parentOrg = getParentOrganization(org);
                  
                  const getEntityIcon = (type: string) => {
                    switch (type) {
                      case 'hospital': return <Hospital className="h-4 w-4 text-primary" />;
                      case 'store': case 'estore': return <Store className="h-4 w-4 text-primary" />;
                      default: return <Building className="h-4 w-4 text-primary" />;
                    }
                  };
                 
                 return (
                 <TableRow key={org.entity_id} className="hover:bg-muted/50">
                    <TableCell>
                      <div>
                        <div className="font-medium">{org.entity_name}</div>
                        {org.description && (
                          <div className="text-xs text-muted-foreground truncate max-w-48">
                            {org.description}
                          </div>
                        )}
                      </div>
                    </TableCell>
                   <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {getEntityTypeAbbreviation(org.entity_type)}
                      </Badge>
                   </TableCell>
                    <TableCell>
                       {parentOrg ? (
                         <div>
                           <div className="text-sm font-medium">{parentOrg.entity_name}</div>
                           <div className="text-xs text-muted-foreground">
                             <span className="font-mono">{parentOrg.entity_platform_id}</span>
                             <span className="ml-1">({getEntityTypeAbbreviation(parentOrg.entity_type)})</span>
                           </div>
                         </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">Root Entity</span>
                        )}
                    </TableCell>
                    <TableCell>
                      <div className="max-w-48">
                        {org.contact_person && (
                          <div className="font-medium text-sm truncate">{org.contact_person}</div>
                        )}
                        {org.email && (
                          <div className="text-xs text-muted-foreground truncate">{org.email}</div>
                        )}
                        {!org.contact_person && !org.email && (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {(org.state || org.country) ? (
                        <span className="truncate max-w-32">
                          {[org.state, org.country].filter(Boolean).join(', ')}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center">
                        {org.is_active === 'active' ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : org.is_active === 'pending' ? (
                          <Clock className="h-4 w-4 text-yellow-500" />
                        ) : org.is_active === 'suspended' ? (
                          <AlertTriangle className="h-4 w-4 text-orange-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* Single Manage Button */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setManagingOrg(org)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                   </TableCell>
                  </TableRow>
                  );
                })
             )}
            </TableBody>
          </Table>
        </Card>


        {/* Edit Organization Dialog */}
        <Dialog open={!!editingOrg} onOpenChange={() => setEditingOrg(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Organization</DialogTitle>
              <DialogDescription>
                Update organization information
              </DialogDescription>
            </DialogHeader>
            
            {editingOrg && (
              <OrganizationForm
                organization={editingOrg}
                onSubmit={handleUpdateOrganization}
                isSubmitting={updateOrgMutation.isPending}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Manage Organization Dialog */}
        <Dialog open={!!managingOrg} onOpenChange={() => setManagingOrg(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Manage {managingOrg?.entity_name}
              </DialogTitle>
              <DialogDescription>
                View details and manage organization settings
              </DialogDescription>
            </DialogHeader>
            
            {managingOrg && (
              <div className="space-y-6">
                {/* Organization Details */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Contact Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span>{managingOrg.billing_email}</span>
                        </div>
                      </div>
                    </div>
                    
                    {managingOrg.address && (
                      <div>
                        <h4 className="font-medium mb-2">Address</h4>
                        <div className="text-sm text-muted-foreground">
                          <div>{managingOrg.address}</div>
                          <div>
                            {[managingOrg.postal_code, managingOrg.country]
                              .filter(Boolean).join(', ')}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Platform Information</h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Platform ID:</span>
                          <span className="ml-2 font-mono">{managingOrg.entity_platform_id}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Type:</span>
                          <Badge className="ml-2" variant="outline">
                            {managingOrg.entity_type}
                          </Badge>
                        </div>
                         {managingOrg.entity_type !== 'organization' && managingOrg.organization_platform_id && (
                           <div>
                             <span className="text-muted-foreground">Parent Organization:</span>
                             <div className="ml-2 text-sm">
                               {(() => {
                                 const parentOrg = organizations.find(org => 
                                   org.entity_platform_id === managingOrg.organization_platform_id
                                 );
                                 return parentOrg ? (
                                   <div>
                                     <div className="font-medium">{parentOrg.entity_name}</div>
                                     <div className="text-xs text-muted-foreground">{parentOrg.entity_platform_id}</div>
                                   </div>
                                 ) : (
                                   <span className="text-muted-foreground">Not found</span>
                                 );
                               })()}
                             </div>
                           </div>
                         )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 pt-4 border-t">
                  {/* Edit Organization Button */}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditingOrg(managingOrg);
                      setManagingOrg(null);
                    }}
                    className="flex items-center gap-2"
                  >
                    <Edit className="h-4 w-4" />
                    Edit {managingOrg.entity_type === 'platform_management' ? 'System Management' : 
                            managingOrg.entity_type === 'channel_partner' ? 'Channel Partner' :
                            managingOrg.entity_type.charAt(0).toUpperCase() + managingOrg.entity_type.slice(1)}
                  </Button>

                  {/* Toggle Status Button */}
                  <Button
                    variant="outline"
                    onClick={() => toggleActiveStatus(managingOrg)}
                    className={`flex items-center gap-2 ${
                      managingOrg.is_active === 'active'
                        ? "text-orange-600 hover:text-orange-700 border-orange-200" 
                        : "text-green-600 hover:text-green-700 border-green-200"
                    }`}
                  >
                    {managingOrg.is_active === 'active' ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                    {managingOrg.is_active === 'active' ? "Deactivate" : "Activate"}
                  </Button>

                  {/* Channel Partner Approval Buttons */}
                  {managingOrg.entity_type === 'channel_partner' && 
                   channelPartners.find(cp => cp.entity_id === managingOrg.entity_id)?.partner_status === 'pending' && (
                    <>
                      <Button
                        variant="outline"
                        onClick={() => approveChannelPartnerMutation.mutate({ partnerId: managingOrg.entity_id, approved: true })}
                        className="flex items-center gap-2 text-green-600 hover:text-green-700 border-green-200"
                        disabled={approveChannelPartnerMutation.isPending}
                      >
                        <Check className="h-4 w-4" />
                        Approve Partner
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => approveChannelPartnerMutation.mutate({ partnerId: managingOrg.entity_id, approved: false })}
                        className="flex items-center gap-2 text-red-600 hover:text-red-700 border-red-200"
                        disabled={approveChannelPartnerMutation.isPending}
                      >
                        <X className="h-4 w-4" />
                        Reject Partner
                      </Button>
                    </>
                  )}

                  {/* Revoke Access Button - Only for active organizations */}
                  {managingOrg.is_active === 'active' && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          className="flex items-center gap-2 text-red-600 hover:text-red-700 border-red-200"
                        >
                          <UserX className="h-4 w-4" />
                          Revoke Access
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Revoke Organization Access</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to revoke access for "{managingOrg.entity_name}"? This will:
                            <br />• Cancel all active subscriptions
                            <br />• Deactivate all user roles
                            <br />• Block platform access
                            <br />• Set status to 'revoked'
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              revokeAccessMutation.mutate(managingOrg);
                              setManagingOrg(null);
                            }}
                            className="bg-red-600 text-white hover:bg-red-700"
                            disabled={revokeAccessMutation.isPending}
                          >
                            {revokeAccessMutation.isPending ? 'Revoking...' : 'Revoke Access'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}

                  {/* Delete Button */}
                  <Button 
                    variant="outline" 
                    className="flex items-center gap-2 text-red-600 hover:text-red-700 border-red-200"
                    onClick={() => setDeletingOrg(managingOrg)}
                  >
                    <Trash2 className="h-4 w-4" />
                    {showDeletedEntities ? "View Deletion Details" : `Delete ${managingOrg.entity_type === 'platform_management' ? 'System Management' : 
                          managingOrg.entity_type === 'channel_partner' ? 'Channel Partner' :
                          managingOrg.entity_type.charAt(0).toUpperCase() + managingOrg.entity_type.slice(1)}`}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog with Reason */}
        <Dialog open={!!deletingOrg} onOpenChange={() => { setDeletingOrg(null); setDeletionReason(""); }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-red-600">
                {showDeletedEntities ? "Deletion Details" : "⚠️ Confirm Organization Deletion"}
              </DialogTitle>
              <DialogDescription>
                {showDeletedEntities ? (
                  deletingOrg && (
                    <div className="space-y-3 mt-4">
                      <p><strong>Organization:</strong> {deletingOrg.entity_name}</p>
                      <p><strong>Deleted At:</strong> {deletingOrg.deleted_at ? format(new Date(deletingOrg.deleted_at), 'PPP at p') : 'N/A'}</p>
                      <p><strong>Reason:</strong> {deletingOrg.deletion_reason || 'No reason provided'}</p>
                    </div>
                  )
                ) : (
                  `This will PERMANENTLY REMOVE "${deletingOrg?.entity_name}" from the system. This action cannot be undone.`
                )}
              </DialogDescription>
            </DialogHeader>
            
            {!showDeletedEntities && (
              <>
                <div className="space-y-4">
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h4 className="font-medium text-red-800 mb-2">⚠️ WARNING: Data Loss Risk</h4>
                    <ul className="text-sm text-red-700 space-y-1">
                      <li>• All organization data will be marked as deleted</li>
                      <li>• User access will be immediately revoked</li>
                      <li>• Related records will be affected</li>
                      <li>• Consider "Revoke Access" instead for policy violations</li>
                    </ul>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="deletion-reason" className="text-sm font-medium">
                      Deletion Reason (Required) *
                    </Label>
                    <Textarea
                      id="deletion-reason"
                      placeholder="Please provide a detailed reason for deletion (e.g., duplicate account, GDPR request, business closure, etc.)"
                      value={deletionReason}
                      onChange={(e) => setDeletionReason(e.target.value)}
                      rows={3}
                      className="w-full"
                    />
                  </div>
                </div>

                <DialogFooter className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => { setDeletingOrg(null); setDeletionReason(""); }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      if (deletingOrg && deletionReason.trim()) {
                        deleteOrgMutation.mutate({ 
                          id: deletingOrg.entity_id, 
                          reason: deletionReason.trim(),
                          entityType: deletingOrg.entity_type
                        });
                      }
                    }}
                    disabled={deleteOrgMutation.isPending || !deletionReason.trim()}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {deleteOrgMutation.isPending ? 'Deleting...' : 'Confirm Deletion'}
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default PlatformOrganizations;