import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/shared/contexts/AuthContext";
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
import { ManagerSearchModal } from "@/components/forms/ManagerSearchModal";
import { OrganizationModal } from "./components/OrganizationCreationModal";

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
  website?: string;
  assigned_manager_id?: string;
  assigned_manager_contact?: string;
  // Manager profile fields
  manager_first_name?: string;
  manager_last_name?: string;
  manager_email?: string;
  currency?: string;
  language?: string;
  vat_gst_number?: string;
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
  subscription_status?: string;
  subscription_tier?: string;
  subscription_end?: string;
  max_users?: number;
  max_hospitals?: number;
  // Additional fields
  brand_name?: string;
  is_regulated?: boolean;
  // Owner fields
  owner_first_name?: string;
  owner_last_name?: string;
  owner_email?: string;
  owner_user_id?: string;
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
  const { user, profile } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [managingOrg, setManagingOrg] = useState<Organization | null>(null);
  const [deletingOrg, setDeletingOrg] = useState<Organization | null>(null);
  const [deletionReason, setDeletionReason] = useState("");
  const [showDeletedEntities, setShowDeletedEntities] = useState(false);
  const [assignMeAsOwner, setAssignMeAsOwner] = useState(false);
  const [assignMeAsManager, setAssignMeAsManager] = useState(false);
  const [creatingOrg, setCreatingOrg] = useState(false);
  const [showOrgModal, setShowOrgModal] = useState(false);
  const [orgModalMode, setOrgModalMode] = useState<'create' | 'edit'>('create');
  const [selectedOrgForModal, setSelectedOrgForModal] = useState<Organization | null>(null);
  const queryClient = useQueryClient();





  // Fetch all user profiles for manager assignment
  const { data: userProfiles = [] } = useQuery({
    queryKey: ['user-profiles'],
    queryFn: async () => {
      console.log('🔍 Fetching user profiles from global.profiles...');
      
      try {
        // Temporary: Use direct table query instead of RPC function
        const { data, error } = await supabase
          .from('profiles')
          .select('user_id, first_name, last_name, email')
          .limit(100);
        
        if (error) {
          console.error('❌ Error fetching user profiles:', error);
          return [];
        }
        
        console.log('✅ User profiles fetched successfully:', data?.length || 0, 'records');
        return data || [];
        
      } catch (err) {
        console.error('❌ Exception fetching user profiles:', err);
        return [];
      }
    },
    retry: 1,
    retryDelay: 1000
  });



  // Fetch all entities (organizations, hospitals, stores, etc.)
  const { data: organizations = [], isLoading, error, refetch } = useQuery({
    queryKey: ['platform-entities', showDeletedEntities],
    queryFn: async () => {
      console.log('🔍 Fetching organizations using CRUD function...');
      
      const { data, error } = await supabase.rpc('crud_entity_master_l01', {
        operation: 'read'
      });

      console.log('📊 CRUD function result:', { data, error, count: data?.data?.length });

      if (error) {
        console.error('❌ RPC crud_entity_master_l01 error:', error);
        throw error;
      }
      
      if (!data) {
        console.warn('⚠️ No data returned from crud_entity_master_l01');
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
        website: entity.website || '',
        assigned_manager_id: entity.assigned_manager_id || '',
        assigned_manager_contact: entity.assigned_manager_contact || '',
        // Manager profile fields
        manager_first_name: entity.manager_first_name || '',
        manager_last_name: entity.manager_last_name || '',
        manager_email: entity.manager_email || '',
        currency: entity.currency || '',
        language: entity.language || '',
        vat_gst_number: entity.vat_gst_number || '',
        notes: entity.notes || '',
        business_registration_number: entity.business_registration_number || '',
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
      // Build parameters object with only the values that are provided
      const params: any = {
        operation: 'UPDATE',
        p_entity_id: id
      };

      // Add all supported parameters - new function supports ALL columns
      if (updates.entity_name !== undefined) params.p_entity_name = updates.entity_name;
      if (updates.entity_type !== undefined) params.p_entity_type = updates.entity_type;
      if (updates.display_name !== undefined) params.p_display_name = updates.display_name;
      if (updates.description !== undefined) params.p_description = updates.description;
      if (updates.address !== undefined) params.p_address = updates.address;
      if (updates.city !== undefined) params.p_city = updates.city;
      if (updates.state !== undefined) params.p_state = updates.state;
      if (updates.postal_code !== undefined) params.p_postal_code = updates.postal_code;
      if (updates.country !== undefined) params.p_country = updates.country;
      if (updates.phone !== undefined) params.p_phone = updates.phone;
      if (updates.website !== undefined) params.p_website = updates.website;
      if (updates.assigned_manager_id !== undefined) params.p_assigned_manager_id = updates.assigned_manager_id;
      if (updates.assigned_manager_contact !== undefined) params.p_assigned_manager_contact = updates.assigned_manager_contact;
      // Manager profile fields
      if (updates.manager_first_name !== undefined) params.p_manager_first_name = updates.manager_first_name;
      if (updates.manager_last_name !== undefined) params.p_manager_last_name = updates.manager_last_name;
      if (updates.manager_email !== undefined) params.p_manager_email = updates.manager_email;
      if (updates.currency !== undefined) params.p_currency = updates.currency;
      if (updates.language !== undefined) params.p_language = updates.language;
      if (updates.vat_gst_number !== undefined) params.p_vat_gst_number = updates.vat_gst_number;
      if (updates.notes !== undefined) params.p_notes = updates.notes;
      if (updates.is_active !== undefined) params.p_is_active = updates.is_active;
      if (updates.accent_color !== undefined) params.p_accent_color = updates.accent_color;
      
      // Owner fields
      if (updates.owner_first_name !== undefined) params.p_owner_first_name = updates.owner_first_name;
      if (updates.owner_last_name !== undefined) params.p_owner_last_name = updates.owner_last_name;
      if (updates.owner_email !== undefined) params.p_owner_email = updates.owner_email;
      if (updates.owner_user_id !== undefined) params.p_owner_user_id = updates.owner_user_id;
      
      // Additional fields
      if (updates.display_name !== undefined) params.p_display_name = updates.display_name;
      if (updates.brand_name !== undefined) params.p_brand_name = updates.brand_name;
      if (updates.incorporation_date !== undefined) params.p_incorporation_date = updates.incorporation_date;
      if (updates.business_registration_number !== undefined) params.p_business_registration_number = updates.business_registration_number;
      if (updates.is_regulated !== undefined) params.p_is_regulated = updates.is_regulated;

      const { data, error } = await supabase.rpc('crud_entity_master_l01', params);
      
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

  const createOrgMutation = useMutation({
    mutationFn: async (newOrg: any) => {
      console.log('🚀 createOrgMutation called with newOrg:', newOrg);
      
      const params: any = {
        operation: 'CREATE',
        p_entity_name: newOrg.entity_name,
        p_entity_type: newOrg.entity_type || 'organization',
        p_country: newOrg.country,
        p_is_active: newOrg.is_active || 'active',
        p_status: 'active'
      };
      
      // Add optional fields
      if (newOrg.address) params.p_address = newOrg.address;
      if (newOrg.postal_code) params.p_postal_code = newOrg.postal_code;
      if (newOrg.city) params.p_city = newOrg.city;
      if (newOrg.state) params.p_state = newOrg.state;
      if (newOrg.phone) params.p_phone = newOrg.phone;
      if (newOrg.website) params.p_website = newOrg.website;
      if (newOrg.assigned_manager_id) params.p_assigned_manager_id = newOrg.assigned_manager_id;
      if (newOrg.assigned_manager_contact) params.p_assigned_manager_contact = newOrg.assigned_manager_contact;
      // Manager profile fields
      if (newOrg.manager_first_name) params.p_manager_first_name = newOrg.manager_first_name;
      if (newOrg.manager_last_name) params.p_manager_last_name = newOrg.manager_last_name;
      if (newOrg.manager_email) params.p_manager_email = newOrg.manager_email;
      if (newOrg.currency) params.p_currency = newOrg.currency;
      if (newOrg.language) params.p_language = newOrg.language;
      if (newOrg.vat_gst_number) params.p_vat_gst_number = newOrg.vat_gst_number;
      if (newOrg.notes) params.p_notes = newOrg.notes;
      if (newOrg.description) params.p_description = newOrg.description;
      
      // Owner fields
      if (newOrg.owner_first_name) params.p_owner_first_name = newOrg.owner_first_name;
      if (newOrg.owner_last_name) params.p_owner_last_name = newOrg.owner_last_name;
      if (newOrg.owner_email) params.p_owner_email = newOrg.owner_email;
      if (newOrg.owner_user_id) params.p_owner_user_id = newOrg.owner_user_id;
      
      // Additional fields
      if (newOrg.display_name) params.p_display_name = newOrg.display_name;
      if (newOrg.brand_name) params.p_brand_name = newOrg.brand_name;
      if (newOrg.incorporation_date) params.p_incorporation_date = newOrg.incorporation_date;
      if (newOrg.business_registration_number) params.p_business_registration_number = newOrg.business_registration_number;
      if (newOrg.is_regulated !== undefined) params.p_is_regulated = newOrg.is_regulated;

      console.log('📤 Sending create parameters to CRUD function:', params);
      
      const { data, error } = await supabase.rpc('crud_entity_master_l01', params);
      
      console.log('📥 CRUD create response:', { data, error });
      
      if (error) {
        console.error('❌ Database create error:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platform-entities'] });
      toast.success("Organization created successfully");
      setCreatingOrg(false);
    },
    onError: (error) => {
      console.error('❌ Create organization error:', error);
      toast.error(`Failed to create organization: ${error.message}`);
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
    
    console.log('🚀 FORM SUBMITTED! handleUpdateOrganization triggered');
    console.log('🔍 Event details:', event);
    console.log('🔍 Event type:', event.type);
    console.log('🔍 Event target:', event.target);
    
    const updates = {
      id: editingOrg.entity_id,
      entity_name: formData.get('name') as string,
      country: formData.get('country') as string,
      entity_type: editingOrg.entity_type, // Don't allow changing entity type
      address: formData.get('address') as string || undefined,
      postal_code: formData.get('postal_code') as string || undefined,
      city: formData.get('city') as string || undefined,
      state: formData.get('state') as string || undefined,
      phone: formData.get('phone') as string || undefined,
      website: formData.get('website') as string || undefined,
      assigned_manager_id: formData.get('assigned_manager_id') as string || undefined,
      assigned_manager_contact: formData.get('assigned_manager_contact') as string || undefined,
      currency: formData.get('currency') as string || undefined,
      language: formData.get('language') as string || undefined,
      vat_gst_number: formData.get('vat_gst_number') as string || undefined,
      notes: formData.get('notes') as string || undefined,
      description: formData.get('description') as string || undefined,
      is_active: formData.get('is_active') as string,
      // Additional fields
      display_name: formData.get('display_name') as string || undefined,
      brand_name: formData.get('brand_name') as string || undefined,
      incorporation_date: formData.get('incorporation_date') as string || undefined,
      business_registration_number: formData.get('business_registration_number') as string || undefined,
      is_regulated: formData.get('is_regulated') === 'true',
      // Owner fields
      owner_first_name: formData.get('owner_first_name') as string || undefined,
      owner_last_name: formData.get('owner_last_name') as string || undefined,
      owner_email: formData.get('owner_email') as string || undefined,
      owner_user_id: assignMeAsOwner && user ? user.id : undefined,
      // Manager profile fields
      manager_first_name: formData.get('manager_first_name') as string || undefined,
      manager_last_name: formData.get('manager_last_name') as string || undefined,
      manager_email: formData.get('manager_email') as string || undefined
    };

    console.log('📤 Submitting organization updates:', updates);
    updateOrgMutation.mutate(updates);
  };

  const handleCreateOrganization = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    console.log('🚀 FORM SUBMITTED! handleCreateOrganization triggered');
    console.log('🔍 Event details:', event);
    console.log('🔍 Event type:', event.type);
    console.log('🔍 Event target:', event.target);
    console.log('🚀 Creating new organization with form data');
    
    const newOrg = {
      entity_name: formData.get('name') as string,
      entity_type: formData.get('entity_type') as string || 'organization',
      country: formData.get('country') as string,
      address: formData.get('address') as string || undefined,
      postal_code: formData.get('postal_code') as string || undefined,
      city: formData.get('city') as string || undefined,
      state: formData.get('state') as string || undefined,
      phone: formData.get('phone') as string || undefined,
      website: formData.get('website') as string || undefined,
      assigned_manager_id: formData.get('assigned_manager_id') as string || undefined,
      assigned_manager_contact: formData.get('assigned_manager_contact') as string || undefined,
      currency: formData.get('currency') as string || undefined,
      language: formData.get('language') as string || undefined,
      vat_gst_number: formData.get('vat_gst_number') as string || undefined,
      notes: formData.get('notes') as string || undefined,
      description: formData.get('description') as string || undefined,
      is_active: 'active', // Default to active for new organizations
      // Additional fields
      display_name: formData.get('display_name') as string || undefined,
      brand_name: formData.get('brand_name') as string || undefined,
      incorporation_date: formData.get('incorporation_date') as string || undefined,
      business_registration_number: formData.get('business_registration_number') as string || undefined,
      is_regulated: formData.get('is_regulated') === 'true',
      // Owner fields
      owner_first_name: formData.get('owner_first_name') as string || undefined,
      owner_last_name: formData.get('owner_last_name') as string || undefined,
      owner_email: formData.get('owner_email') as string || undefined,
      owner_user_id: assignMeAsOwner && user ? user.id : undefined,
      // Manager profile fields
      manager_first_name: formData.get('manager_first_name') as string || undefined,
      manager_last_name: formData.get('manager_last_name') as string || undefined,
      manager_email: formData.get('manager_email') as string || undefined
    };
    
    console.log('📋 New organization data:', newOrg);
    createOrgMutation.mutate(newOrg);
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
          <Label htmlFor="display_name">Display Name</Label>
          <Input
            id="display_name"
            name="display_name"
            defaultValue={organization?.display_name}
            placeholder="Friendly display name (optional)"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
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
        
        <div className="space-y-2">
          <Label htmlFor="brand_name">Brand Name</Label>
          <Input
            id="brand_name"
            name="brand_name"
            defaultValue={organization?.brand_name}
            placeholder="Marketing/brand name (optional)"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="incorporation_date">Incorporation Date</Label>
          <Input
            id="incorporation_date"
            name="incorporation_date"
            type="date"
            defaultValue={organization?.incorporation_date}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="business_registration_number">Business Registration Number</Label>
          <Input
            id="business_registration_number"
            name="business_registration_number"
            defaultValue={organization?.business_registration_number}
            placeholder="e.g., 12345678901"
          />
        </div>
      </div>

      {/* Incorporation certificate upload */}
      <div className="space-y-2">
        <Label htmlFor="incorporation_certificate">Incorporation Certificate</Label>
        <Input
          id="incorporation_certificate"
          name="incorporation_certificate"
          type="file"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        <p className="text-sm text-gray-500">
          Upload your incorporation certificate (PDF, DOC, DOCX, JPG, PNG - Max 10MB)
        </p>
        {organization?.certificate_of_incorporation_url && (
          <div className="flex items-center space-x-2 text-sm text-green-600">
            <CheckCircle className="h-4 w-4" />
            <span>Certificate uploaded</span>
            <a 
              href={organization.certificate_of_incorporation_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              View
            </a>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="vat_gst_number">VAT/GST Number</Label>
          <Input
            id="vat_gst_number"
            name="vat_gst_number"
            defaultValue={organization?.vat_gst_number}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="is_regulated">Regulated Entity</Label>
          <Select name="is_regulated" defaultValue={organization?.is_regulated ? "true" : "false"}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="false">No - Not regulated</SelectItem>
              <SelectItem value="true">Yes - Regulated entity</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Section Divider */}
      <div className="border-t pt-6 mt-6">
        <h3 className="text-lg font-medium mb-4">Contact Information</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              name="phone"
              defaultValue={organization?.phone}
            />
          </div>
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

      {/* Owner Information Section */}
      <div className="border-t pt-4">
        <h3 className="text-lg font-medium mb-4">Owner Information</h3>
        
        <div className="flex items-center space-x-2 mb-4">
          <Checkbox
            id="assign_me_as_owner"
            name="assign_me_as_owner"
            checked={assignMeAsOwner}
            onCheckedChange={(checked) => {
              console.log('🔄 Owner checkbox changed:', checked);
              setAssignMeAsOwner(!!checked);
              
              if (checked && user) {
                console.log('🔍 Current user object:', user);
                console.log('🔍 User metadata:', user.user_metadata);
                console.log('🔍 Profile object:', profile);
                
                // Get the form element to ensure we're working within the correct context
                const form = document.querySelector('form');
                if (!form) {
                  console.error('❌ Form not found');
                  return;
                }
                
                // Auto-populate owner fields with current user data
                const ownerFirstNameInput = form.querySelector('[name="owner_first_name"]') as HTMLInputElement;
                const ownerLastNameInput = form.querySelector('[name="owner_last_name"]') as HTMLInputElement;
                const ownerEmailInput = form.querySelector('[name="owner_email"]') as HTMLInputElement;
                
                console.log('🔍 Found input elements:', {
                  firstName: !!ownerFirstNameInput,
                  lastName: !!ownerLastNameInput,
                  email: !!ownerEmailInput
                });
                
                // Only populate fields with actual data - no empty strings
                if (ownerFirstNameInput && user.user_metadata?.first_name) {
                  ownerFirstNameInput.value = user.user_metadata.first_name;
                  ownerFirstNameInput.dispatchEvent(new Event('input', { bubbles: true }));
                  ownerFirstNameInput.dispatchEvent(new Event('change', { bubbles: true }));
                  console.log('✅ Set owner first name:', user.user_metadata.first_name);
                }
                
                if (ownerLastNameInput && user.user_metadata?.last_name) {
                  ownerLastNameInput.value = user.user_metadata.last_name;
                  ownerLastNameInput.dispatchEvent(new Event('input', { bubbles: true }));
                  ownerLastNameInput.dispatchEvent(new Event('change', { bubbles: true }));
                  console.log('✅ Set owner last name:', user.user_metadata.last_name);
                }
                
                if (ownerEmailInput && user.email) {
                  ownerEmailInput.value = user.email;
                  ownerEmailInput.dispatchEvent(new Event('input', { bubbles: true }));
                  ownerEmailInput.dispatchEvent(new Event('change', { bubbles: true }));
                  console.log('✅ Set owner email:', user.email);
                }
                
                // Also show a toast notification
                toast.success(`Auto-populated owner fields with ${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`);
                console.log('✅ Auto-populated owner fields with current user data');
              } else if (!checked) {
                // Clear owner fields when unchecked
                const form = document.querySelector('form');
                if (!form) return;
                
                const ownerFirstNameInput = form.querySelector('[name="owner_first_name"]') as HTMLInputElement;
                const ownerLastNameInput = form.querySelector('[name="owner_last_name"]') as HTMLInputElement;
                const ownerEmailInput = form.querySelector('[name="owner_email"]') as HTMLInputElement;
                
                if (ownerFirstNameInput) {
                  ownerFirstNameInput.value = '';
                  ownerFirstNameInput.dispatchEvent(new Event('input', { bubbles: true }));
                  ownerFirstNameInput.dispatchEvent(new Event('change', { bubbles: true }));
                }
                if (ownerLastNameInput) {
                  ownerLastNameInput.value = '';
                  ownerLastNameInput.dispatchEvent(new Event('input', { bubbles: true }));
                  ownerLastNameInput.dispatchEvent(new Event('change', { bubbles: true }));
                }
                if (ownerEmailInput) {
                  ownerEmailInput.value = '';
                  ownerEmailInput.dispatchEvent(new Event('input', { bubbles: true }));
                  ownerEmailInput.dispatchEvent(new Event('change', { bubbles: true }));
                }
                
                console.log('🔄 Cleared owner fields');
              }
            }}
          />
          <Label htmlFor="assign_me_as_owner" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            Assign me as organization owner
          </Label>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="owner_first_name">Owner First Name</Label>
            <Input
              id="owner_first_name"
              name="owner_first_name"
              defaultValue={organization?.owner_first_name}
              placeholder="First name"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="owner_last_name">Owner Last Name</Label>
            <Input
              id="owner_last_name"
              name="owner_last_name"
              defaultValue={organization?.owner_last_name}
              placeholder="Last name"
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="owner_email">Owner Email</Label>
          <Input
            id="owner_email"
            name="owner_email"
            type="email"
            defaultValue={organization?.owner_email}
            placeholder="owner@organization.com"
          />
        </div>
      </div>

      {/* Manager Information Section */}
      <div className="border-t pt-4">
        <h3 className="text-lg font-medium mb-4">Manager Information</h3>
        
        <div className="flex items-center space-x-2 mb-4">
          <Checkbox
            id="assign_me_as_manager"
            name="assign_me_as_manager"
            checked={assignMeAsManager}
            onCheckedChange={(checked) => {
              console.log('🔄 Manager checkbox changed:', checked);
              setAssignMeAsManager(!!checked);
              
              if (checked && user) {
                console.log('🔍 Manager checkbox - Current user:', user);
                console.log('🔍 Manager checkbox - User metadata:', user.user_metadata);
                
                // Get the form element to ensure we're working within the correct context
                const form = document.querySelector('form');
                if (!form) {
                  console.error('❌ Form not found');
                  return;
                }
                
                // Auto-populate all manager fields with current user data
                const managerIdInput = form.querySelector('[name="assigned_manager_id"]') as HTMLInputElement;
                const managerContactInput = form.querySelector('[name="assigned_manager_contact"]') as HTMLInputElement;
                const managerFirstNameInput = form.querySelector('[name="manager_first_name"]') as HTMLInputElement;
                const managerLastNameInput = form.querySelector('[name="manager_last_name"]') as HTMLInputElement;
                const managerEmailInput = form.querySelector('[name="manager_email"]') as HTMLInputElement;
                
                console.log('🔍 Manager inputs found:', {
                  id: !!managerIdInput,
                  contact: !!managerContactInput,
                  firstName: !!managerFirstNameInput,
                  lastName: !!managerLastNameInput,
                  email: !!managerEmailInput
                });
                
                // Only populate fields with actual data - user.id is the platform_id for current user
                if (managerIdInput && user.id) {
                  managerIdInput.value = user.id;
                  managerIdInput.dispatchEvent(new Event('input', { bubbles: true }));
                  managerIdInput.dispatchEvent(new Event('change', { bubbles: true }));
                  console.log('✅ Set manager ID (user platform_id):', user.id);
                }
                
                // Manager Contact - use phone if available, otherwise email, but only if they exist
                if (managerContactInput) {
                  const phone = user.user_metadata?.phone;
                  const email = user.email;
                  const contact = phone || email;
                  
                  if (contact) {
                    managerContactInput.value = contact;
                    managerContactInput.dispatchEvent(new Event('input', { bubbles: true }));
                    managerContactInput.dispatchEvent(new Event('change', { bubbles: true }));
                    console.log('✅ Set manager contact:', contact, phone ? '(phone)' : '(email)');
                  }
                }
                
                // First Name - only if exists and not empty
                if (managerFirstNameInput && user.user_metadata?.first_name) {
                  managerFirstNameInput.value = user.user_metadata.first_name;
                  managerFirstNameInput.dispatchEvent(new Event('input', { bubbles: true }));
                  managerFirstNameInput.dispatchEvent(new Event('change', { bubbles: true }));
                  console.log('✅ Set manager first name:', user.user_metadata.first_name);
                }
                
                // Last Name - only if exists and not empty
                if (managerLastNameInput && user.user_metadata?.last_name) {
                  managerLastNameInput.value = user.user_metadata.last_name;
                  managerLastNameInput.dispatchEvent(new Event('input', { bubbles: true }));
                  managerLastNameInput.dispatchEvent(new Event('change', { bubbles: true }));
                  console.log('✅ Set manager last name:', user.user_metadata.last_name);
                }
                
                // Email - only if exists
                if (managerEmailInput && user.email) {
                  managerEmailInput.value = user.email;
                  managerEmailInput.dispatchEvent(new Event('input', { bubbles: true }));
                  managerEmailInput.dispatchEvent(new Event('change', { bubbles: true }));
                  console.log('✅ Set manager email:', user.email);
                }
                
                // Also show a toast notification
                toast.success(`Auto-populated manager fields with ${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`);
                console.log('✅ Auto-populated all manager fields with current user data');
              } else if (!checked) {
                // Clear all manager fields when unchecked
                const form = document.querySelector('form');
                if (!form) return;
                
                const managerIdInput = form.querySelector('[name="assigned_manager_id"]') as HTMLInputElement;
                const managerContactInput = form.querySelector('[name="assigned_manager_contact"]') as HTMLInputElement;
                const managerFirstNameInput = form.querySelector('[name="manager_first_name"]') as HTMLInputElement;
                const managerLastNameInput = form.querySelector('[name="manager_last_name"]') as HTMLInputElement;
                const managerEmailInput = form.querySelector('[name="manager_email"]') as HTMLInputElement;
                
                if (managerIdInput) {
                  managerIdInput.value = '';
                  managerIdInput.dispatchEvent(new Event('input', { bubbles: true }));
                  managerIdInput.dispatchEvent(new Event('change', { bubbles: true }));
                }
                if (managerContactInput) {
                  managerContactInput.value = '';
                  managerContactInput.dispatchEvent(new Event('input', { bubbles: true }));
                  managerContactInput.dispatchEvent(new Event('change', { bubbles: true }));
                }
                if (managerFirstNameInput) {
                  managerFirstNameInput.value = '';
                  managerFirstNameInput.dispatchEvent(new Event('input', { bubbles: true }));
                  managerFirstNameInput.dispatchEvent(new Event('change', { bubbles: true }));
                }
                if (managerLastNameInput) {
                  managerLastNameInput.value = '';
                  managerLastNameInput.dispatchEvent(new Event('input', { bubbles: true }));
                  managerLastNameInput.dispatchEvent(new Event('change', { bubbles: true }));
                }
                if (managerEmailInput) {
                  managerEmailInput.value = '';
                  managerEmailInput.dispatchEvent(new Event('input', { bubbles: true }));
                  managerEmailInput.dispatchEvent(new Event('change', { bubbles: true }));
                }
                
                console.log('🔄 Cleared all manager fields');
              }
            }}
          />
          <Label htmlFor="assign_me_as_manager" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            Assign me as organization manager
          </Label>
        </div>

        {/* Manager Search Modal */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Or search for a manager:</Label>
          <ManagerSearchModal
            onSelectManager={(manager) => {
              console.log('🔍 Selected manager data:', manager);
              
              // Only populate fields with actual data from global.profiles
              const managerIdInput = document.querySelector('[name="assigned_manager_id"]') as HTMLInputElement;
              const managerContactInput = document.querySelector('[name="assigned_manager_contact"]') as HTMLInputElement;
              const managerFirstNameInput = document.querySelector('[name="manager_first_name"]') as HTMLInputElement;
              const managerLastNameInput = document.querySelector('[name="manager_last_name"]') as HTMLInputElement;
              const managerEmailInput = document.querySelector('[name="manager_email"]') as HTMLInputElement;
              
              // Manager ID - use platform_id (which is the user_id from profiles table)
              if (managerIdInput && (manager.platform_id || manager.id)) {
                const platformId = manager.platform_id || manager.id;
                managerIdInput.value = platformId;
                managerIdInput.dispatchEvent(new Event('input', { bubbles: true }));
                console.log('✅ Set manager platform_id:', platformId);
              }
              
              // Manager Contact - use phone if available, otherwise email
              if (managerContactInput) {
                const contactValue = manager.user_metadata?.phone || manager.email || '';
                if (contactValue) {
                  managerContactInput.value = contactValue;
                  managerContactInput.dispatchEvent(new Event('input', { bubbles: true }));
                }
              }
              
              // First Name - only if exists
              if (managerFirstNameInput && manager.user_metadata?.first_name) {
                managerFirstNameInput.value = manager.user_metadata.first_name;
                managerFirstNameInput.dispatchEvent(new Event('input', { bubbles: true }));
              }
              
              // Last Name - only if exists  
              if (managerLastNameInput && manager.user_metadata?.last_name) {    
                managerLastNameInput.value = manager.user_metadata.last_name;
                managerLastNameInput.dispatchEvent(new Event('input', { bubbles: true }));
              }
              
              // Email - only if exists
              if (managerEmailInput && manager.email) {
                managerEmailInput.value = manager.email;
                managerEmailInput.dispatchEvent(new Event('input', { bubbles: true }));
              }
              
              toast.success(`Selected ${manager.user_metadata?.first_name || ''} ${manager.user_metadata?.last_name || ''} as manager`);
            }}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="assigned_manager_id">Manager ID (user_platform_id)</Label>
            <Input
              id="assigned_manager_id"
              name="assigned_manager_id"
              defaultValue={organization?.assigned_manager_id}
              placeholder="Manager's platform ID"
            />
            <p className="text-xs text-gray-500">Auto-populated from global.profiles</p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="assigned_manager_contact">Manager Contact</Label>
            <Input
              id="assigned_manager_contact"
              name="assigned_manager_contact"
              defaultValue={organization?.assigned_manager_contact}
              placeholder="Manager's phone or email"
            />
            <p className="text-xs text-gray-500">Phone (preferred) or email from global.profiles - only if available</p>
          </div>
        </div>
        
        {/* Manager Profile Fields */}
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="manager_first_name">Manager First Name</Label>
            <Input
              id="manager_first_name"
              name="manager_first_name"
              defaultValue={organization?.manager_first_name}
              placeholder="First name"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="manager_last_name">Manager Last Name</Label>
            <Input
              id="manager_last_name"
              name="manager_last_name"
              defaultValue={organization?.manager_last_name}
              placeholder="Last name"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="manager_email">Manager Email</Label>
            <Input
              id="manager_email"
              name="manager_email"
              type="email"
              defaultValue={organization?.manager_email}
              placeholder="manager@organization.com"
            />
          </div>
        </div>
      </div>
      {/* End Manager Information Section */}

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
          
          <Button 
            onClick={() => {
              setOrgModalMode('create');
              setSelectedOrgForModal(null);
              setShowOrgModal(true);
            }}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Organization
          </Button>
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
                        {org.email && (
                          <div className="text-sm truncate">{org.email}</div>
                        )}
                        {!org.email && (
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


        {/* Create Organization Dialog */}
        <Dialog open={creatingOrg} onOpenChange={() => setCreatingOrg(false)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Organization</DialogTitle>
              <DialogDescription>
                Add a new organization to the platform with owner and manager assignment
              </DialogDescription>
            </DialogHeader>
            
            <OrganizationForm
              onSubmit={handleCreateOrganization}
              isSubmitting={createOrgMutation.isPending}
            />
          </DialogContent>
        </Dialog>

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
                        {/* Contact information removed */}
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
                      setOrgModalMode('edit');
                      setSelectedOrgForModal(managingOrg);
                      setShowOrgModal(true);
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

        {/* Organization Modal - New Unified Modal */}
        <OrganizationModal
          isOpen={showOrgModal}
          onClose={() => {
            setShowOrgModal(false);
            setSelectedOrgForModal(null);
          }}
          onSuccess={() => {
            refetch();
          }}
          mode={orgModalMode}
          organization={selectedOrgForModal}
        />
      </div>
    </div>
  );
};

export default PlatformOrganizations;