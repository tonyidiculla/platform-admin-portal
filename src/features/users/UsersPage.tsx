import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import PetOwnerBadge from "@/components/PetOwnerBadge";

import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useUsersWithRoles } from '@/shared/hooks/useUserRoleFromAssignments';
import { useUserPermissions } from '@/shared/hooks/useUserPermissions';

import { Search, UserCog, Shield, Building, Users, Eye, Save, X, Edit, UserPlus, ChevronUp, ChevronDown, ArrowUpDown, Check } from 'lucide-react';
import { format } from 'date-fns';
import { safeFormatDate } from '@/utils/dateUtils';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';

// Organization Cell Component (now simplified since data comes from view)
const OrganizationCell = ({ organizationName, organizationPlatformId }: { 
  organizationName?: string; 
  organizationPlatformId?: string; 
}) => {
  if (!organizationName) {
    return <span className="text-muted-foreground">Not assigned</span>;
  }

  return (
    <div>
      <div className="flex items-center gap-1">
        <Building className="h-3 w-3" />
        <span className="text-sm font-medium" title={organizationName}>
          {organizationName}
        </span>
      </div>
      <div className="text-xs text-muted-foreground">
        ID: {organizationPlatformId || 'N/A'}
      </div>
    </div>
  );
};

// Entities Cell Component  
const EntitiesCell = ({ user }: { user: any }) => {
  const entities = user.entities || [];

  if (entities.length === 0) {
    return <span className="text-muted-foreground text-xs">No entities</span>;
  }

  return (
    <div className="space-y-1">
      {entities.map((entity: any, index: number) => (
        <div key={index} className="text-xs">
          <div className="flex items-center gap-1">
            <Building className="h-3 w-3" />
            <span className="font-medium">{entity.entity_name}</span>
          </div>
          <div className="text-muted-foreground ml-4">
            {entity.entity_type === 'hospital' ? 'Hospital' : 
             entity.entity_type === 'store' ? 'Store' : 
             entity.entity_type === 'channel_partner' ? 'Channel Partner' : 
             'Entity'} • ID: {entity.entity_platform_id}
          </div>
        </div>
      ))}
    </div>
  );
};

// Role Assignment Section Component
const RoleAssignmentSection = ({ user, onRoleAssigned }: { user: any; onRoleAssigned: () => void }) => {
  const [availableRoles, setAvailableRoles] = useState<{id: string, role_name: string, display_name: string}[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loadAvailableRoles = async () => {
      const { data, error } = await supabase.rpc('get_platform_roles');

      if (error) {
        console.error('Error loading roles:', error);
        return;
      }
      
      setAvailableRoles(data || []);
    };

    loadAvailableRoles();
  }, []);

  const handleAssignRole = async () => {
    if (!selectedRoleId) return;

    setAssigning(true);
    try {
      const { data, error } = await supabase.rpc('assign_user_role', {
        p_user_id: user.id,
        p_system_role_id: selectedRoleId
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Role assigned successfully",
      });

      setSelectedRoleId('');
      onRoleAssigned();
    } catch (error) {
      console.error('Error assigning role:', error);
      toast({
        title: "Error",
        description: "Failed to assign role",
        variant: "destructive",
      });
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="text-sm font-medium">Assign New Role</div>
      <div className="flex gap-2">
        <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Select a role to assign" />
          </SelectTrigger>
          <SelectContent>
            {availableRoles.map(role => (
              <SelectItem key={role.id} value={role.id}>
                {role.display_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          onClick={handleAssignRole}
          disabled={!selectedRoleId || assigning}
          size="sm"
        >
          <UserPlus className="h-4 w-4 mr-1" />
          {assigning ? 'Assigning...' : 'Assign'}
        </Button>
      </div>
    </div>
  );
};

const PlatformUserManagement = () => {
  const { users, loading, error, refresh, totalCount } = useUsersWithRoles();
  const [availableRoles, setAvailableRoles] = useState<any[]>([]);
  const [approvingUser, setApprovingUser] = useState<string | null>(null);
  const { toast } = useToast();

  // Handle user approval/rejection
  const handleApproval = async (userId: string, approved: boolean) => {
    console.log('🔄 Starting approval process for user:', userId, 'approved:', approved);
    setApprovingUser(userId);
    try {
      const { data, error } = await supabase.rpc('update_user_approval_status', {
        target_user_id: userId,
        approved: approved
      });

      console.log('📡 RPC response:', { data, error });

      if (error) {
        console.error('❌ RPC error:', error);
        throw error;
      }

      console.log('✅ User approval status updated successfully');

      toast({
        title: approved ? "User Approved" : "User Rejected",
        description: `User has been ${approved ? 'approved' : 'rejected'} successfully`,
        variant: approved ? "default" : "destructive"
      });

      refresh();
    } catch (error) {
      console.error('❌ Error updating approval status:', error);
      toast({
        title: "Error",
        description: `Failed to update approval status: ${error.message || 'Unknown error'}`,
        variant: "destructive"
      });
    } finally {
      setApprovingUser(null);
    }
  };
  
  // Fetch available roles using RPC
  useEffect(() => {
    const fetchAvailableRoles = async () => {
      console.log('🔍 Fetching available roles from platform_roles...');
      const { data, error } = await supabase.rpc('get_platform_roles');
      
      if (error) {
        console.error('❌ Error fetching available roles:', error);
        return;
      }
      
      console.log('✅ Available roles fetched:', data?.length || 0, 'roles');
      console.log('🎯 Sample roles:', data?.slice(0, 3));
      setAvailableRoles(data || []);
    };

    fetchAvailableRoles();
  }, []);
  
  const getRoleOptions = () => {
    return availableRoles.map(role => ({
      value: role.role_name,
      label: role.display_name
    }));
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: 'asc' | 'desc';
  } | null>(null);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (columnKey: string) => {
    if (!sortConfig || sortConfig.key !== columnKey) {
      return <ArrowUpDown className="h-4 w-4" />;
    }
    return sortConfig.direction === 'asc' ? 
      <ChevronUp className="h-4 w-4" /> : 
      <ChevronDown className="h-4 w-4" />;
  };

  const filteredUsers = users.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    
    // Search across all displayed fields
    const matchesSearch = !searchTerm || [
      user.first_name,
      user.last_name,
      user.email,
      user.phone,
      user.platform_id,
      user.privilege_level,
      user.address,
      user.city,
      user.state,
      user.postal_code,
      user.emergency_contact_name,
      user.emergency_contact_phone,
      user.notes,
      user.organization_name,
      user.hospital_name,
      user.organization_id,
      // Search in approval status
      user.is_approved ? 'approved' : 'pending approval',
      // Search in roles
      ...(user.roles?.map(role => [role.display_name, role.role_name, role.department].filter(Boolean)).flat() || []),
      // Search in permissions - using roles.privileges instead since permissions is not on user object
      ...(user.roles?.map(role => role.privileges || []).flat().filter(Boolean) || [])
    ].some(field => 
      field && field.toString().toLowerCase().includes(searchLower)
    );
    
    const matchesRole = filterRole === 'all' || user.roles?.some(role => role.role_name === filterRole);
    
    return matchesSearch && matchesRole;
  }).sort((a, b) => {
    if (!sortConfig) return 0;

    const { key, direction } = sortConfig;
    let aValue: any = '';
    let bValue: any = '';

    switch (key) {
      case 'name':
        aValue = `${a.first_name || ''} ${a.last_name || ''}`.trim().toLowerCase();
        bValue = `${b.first_name || ''} ${b.last_name || ''}`.trim().toLowerCase();
        break;
      case 'roles':
        // Sort by primary role (highest level role)
        const aPrimaryRole = a.roles?.sort((r1, r2) => (r1.level || 999) - (r2.level || 999))?.[0];
        const bPrimaryRole = b.roles?.sort((r1, r2) => (r1.level || 999) - (r2.level || 999))?.[0];
        aValue = aPrimaryRole?.display_name?.toLowerCase() || 'zzz'; // Put unassigned roles at end
        bValue = bPrimaryRole?.display_name?.toLowerCase() || 'zzz';
        break;
      case 'status':
        aValue = a.is_approved ? 'approved' : 'pending';
        bValue = b.is_approved ? 'approved' : 'pending';
        break;
      case 'organization':
        // Use organization_name from the user object
        aValue = a.organization_name?.toLowerCase() || 'zzz'; // Put unassigned at end
        bValue = b.organization_name?.toLowerCase() || 'zzz';
        break;
      case 'entity':
        // Sort by hospital/entity name
        aValue = a.hospital_name?.toLowerCase() || 'zzz'; // Put unassigned at end
        bValue = b.hospital_name?.toLowerCase() || 'zzz';
        break;
      default:
        return 0;
    }

    if (aValue < bValue) {
      return direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  const getPrivilegeLevelColor = (level: string) => {
    switch (level) {
      case 'platform_admin': return 'bg-red-100 text-red-800';
      case 'organization_admin': return 'bg-blue-100 text-blue-800';
      case 'entity_admin': return 'bg-green-100 text-green-800';
      case 'department_manager': return 'bg-purple-100 text-purple-800';
      case 'medical_practitioner': return 'bg-cyan-100 text-cyan-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Permissions Manager Component
  const PermissionsManager = ({ user, onPermissionsUpdate }: { user: any; onPermissionsUpdate: () => void }) => {
    const { permissions: userPermissions } = useUserPermissions(user.auth_user_id);
    const [allPermissions, setAllPermissions] = useState<any[]>([]);
    const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // Fetch all available permissions from hospital_role_assignments
    useEffect(() => {
      const fetchAllPermissions = async () => {
        const { data } = await supabase
          .from('hospital_role_selection')
          .select('*')
          .eq('is_enabled', true)
          .order('hospital_id', { ascending: true });
        
        if (data) {
          setAllPermissions(data);
        }
      };

      fetchAllPermissions();
    }, []);

    // Initialize selected permissions from user's current permissions
    useEffect(() => {
      if (userPermissions && userPermissions.length > 0) {
        const currentPermissions = new Set(userPermissions.map(p => p.permission_name));
        setSelectedPermissions(currentPermissions);
      }
    }, [userPermissions]);

    const handlePermissionToggle = (permissionName: string) => {
      const newSelected = new Set(selectedPermissions);
      if (newSelected.has(permissionName)) {
        newSelected.delete(permissionName);
      } else {
        newSelected.add(permissionName);
      }
      setSelectedPermissions(newSelected);
    };

    const handleSavePermissions = async () => {
      setSaving(true);
      try {
        // This would need to be implemented with proper role/permission management
        // For now, we'll show a success message
        console.log('Saving permissions:', Array.from(selectedPermissions));
        alert('Permissions updated successfully! (Note: Backend implementation needed)');
        setIsEditing(false);
        onPermissionsUpdate();
      } catch (error) {
        console.error('Error saving permissions:', error);
        alert('Failed to save permissions: ' + (error as Error).message);
      } finally {
        setSaving(false);
      }
    };

    const handleCancel = () => {
      // Reset to original permissions
      if (userPermissions) {
        const currentPermissions = new Set(userPermissions.map(p => p.permission_name));
        setSelectedPermissions(currentPermissions);
      }
      setIsEditing(false);
    };

    // Group permissions by module
    const permissionsByModule = allPermissions.reduce((acc, permission) => {
      const module = permission.module_name || 'General';
      if (!acc[module]) {
        acc[module] = [];
      }
      acc[module].push(permission);
      return acc;
    }, {} as Record<string, any[]>);

    return (
      <div className="space-y-4">
        {!isEditing ? (
          <>
            {/* Read-only view */}
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Current permissions ({userPermissions?.length || 0})
              </div>
              <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
                Edit Permissions
              </Button>
            </div>
            {userPermissions && userPermissions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {userPermissions.map((permission, index) => (
                  <Badge key={index} variant="outline" className="justify-start">
                    {permission.permission_name}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No permissions assigned</p>
            )}
          </>
        ) : (
          <>
            {/* Edit mode */}
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">
                Edit Permissions ({selectedPermissions.size} selected)
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCancel} variant="outline" size="sm">
                  <X className="h-4 w-4 mr-1" />
                  Cancel
                </Button>
                <Button onClick={handleSavePermissions} disabled={saving} size="sm">
                  <Save className="h-4 w-4 mr-1" />
                  {saving ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
            
            <div className="space-y-4 max-h-96 overflow-y-auto border rounded-lg p-4">
              {Object.entries(permissionsByModule).map(([module, permissions]) => (
                <div key={module}>
                  <div className="font-medium text-sm mb-2 text-primary">{module}</div>
                   <div className="grid grid-cols-1 gap-2 ml-4">
                     {(permissions as any[]).map((permission) => (
                      <div key={permission.permission_name} className="flex items-center space-x-2">
                        <Checkbox
                          id={permission.permission_name}
                          checked={selectedPermissions.has(permission.permission_name)}
                          onCheckedChange={() => handlePermissionToggle(permission.permission_name)}
                        />
                        <Label 
                          htmlFor={permission.permission_name}
                          className="text-sm cursor-pointer flex-1"
                        >
                          <div className="font-medium">{permission.permission_name}</div>
                          {permission.description && (
                            <div className="text-xs text-muted-foreground">{permission.description}</div>
                          )}
                        </Label>
                        <Badge variant="secondary" className="text-xs">
                          {permission.permission_type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                  <Separator className="mt-3" />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  // Edit User Modal Component
  const EditUserModal = ({ user, onClose, onSuccess }: { user: any; onClose: () => void; onSuccess: () => void }) => {
    const { toast } = useToast();
    const [formData, setFormData] = useState({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || '',
      city: user.city || '',
      state: user.state || '',
      postal_code: user.postal_code || '',
      emergency_contact_name: user.emergency_contact_name || '',
      emergency_contact_phone: user.emergency_contact_phone || '',
      notes: user.notes || ''
    });
    const [saving, setSaving] = useState(false);

    const handleInputChange = (field: string, value: string) => {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    };

    const handleSave = async () => {
      setSaving(true);
      try {
        const { error } = await supabase
          .schema('global').from('profiles')
          .update(formData)
          .eq('id', user.id);

        if (error) {
          console.error('Supabase error:', error);
          throw error;
        }

        toast({
          title: "Success",
          description: "User details updated successfully",
        });

        onSuccess();
        onClose();
      } catch (error) {
        console.error('Error updating user:', error);
        toast({
          title: "Error",
          description: "Failed to update user details: " + (error as Error).message,
          variant: "destructive",
        });
      } finally {
        setSaving(false);
      }
    };

    return (
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="h-5 w-5" />
            Edit User Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="first_name">First Name</Label>
              <Input
                id="first_name"
                value={formData.first_name}
                onChange={(e) => handleInputChange('first_name', e.target.value)}
                placeholder="Enter first name"
              />
            </div>
            <div>
              <Label htmlFor="last_name">Last Name</Label>
              <Input
                id="last_name"
                value={formData.last_name}
                onChange={(e) => handleInputChange('last_name', e.target.value)}
                placeholder="Enter last name"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter email address"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Enter phone number"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="Enter address"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                placeholder="Enter city"
              />
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={formData.state}
                onChange={(e) => handleInputChange('state', e.target.value)}
                placeholder="Enter state"
              />
            </div>
            <div>
              <Label htmlFor="postal_code">Postal Code</Label>
              <Input
                id="postal_code"
                value={formData.postal_code}
                onChange={(e) => handleInputChange('postal_code', e.target.value)}
                placeholder="Enter postal code"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="emergency_contact_name">Emergency Contact Name</Label>
              <Input
                id="emergency_contact_name"
                value={formData.emergency_contact_name}
                onChange={(e) => handleInputChange('emergency_contact_name', e.target.value)}
                placeholder="Enter emergency contact name"
              />
            </div>
            <div>
              <Label htmlFor="emergency_contact_phone">Emergency Contact Phone</Label>
              <Input
                id="emergency_contact_phone"
                value={formData.emergency_contact_phone}
                onChange={(e) => handleInputChange('emergency_contact_phone', e.target.value)}
                placeholder="Enter emergency contact phone"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Enter any additional notes"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button onClick={onClose} variant="outline" disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    );
  };

  const UserDetailsModal = ({ user }: { user: any }) => {
    const { permissions, roles } = useUserPermissions(user.auth_user_id);
    const { toast } = useToast();
    const [showEditModal, setShowEditModal] = useState(false);

    const handleRevokeAccess = async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        console.log('🔄 Revoking access for user:', user.id, user.user_id);
        const { error } = await supabase
          .schema('global').from('profiles')
          .update({ is_approved: false })
          .eq('user_id', user.user_id); // Use user_id not id
        
        if (error) {
          console.error('❌ Supabase error:', error);
          throw error;
        }
        
        console.log('✅ Access revoked successfully');
        await refresh(); // Refresh the users list
        toast({
          title: "Success",
          description: "User access revoked successfully",
        });
      } catch (error) {
        console.error('❌ Error revoking access:', error);
        toast({
          title: "Error",
          description: "Failed to revoke user access: " + (error as Error).message,
          variant: "destructive",
        });
      }
    };

    const handleDeleteUser = async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        try {
          console.log('Deleting user:', user.id);
          const { error } = await supabase
            .schema('global').from('profiles')
            .delete()
            .eq('id', user.id);
          
          if (error) {
            console.error('Supabase error:', error);
            throw error;
          }
          
          console.log('User deleted successfully');
          await refresh(); // Refresh the users list
          toast({
            title: "Success",
            description: "User deleted successfully",
          });
        } catch (error) {
          console.error('Error deleting user:', error);
          toast({
            title: "Error",
            description: "Failed to delete user: " + (error as Error).message,
            variant: "destructive",
          });
        }
      }
    };

    const handleApproveUser = async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        console.log('🔄 Approving user:', user.id, user.user_id);
        const { error } = await supabase
          .schema('global').from('profiles')
          .update({ is_approved: true })
          .eq('user_id', user.user_id); // Use user_id not id
        
        if (error) {
          console.error('Supabase error:', error);
          throw error;
        }
        
        console.log('User approved successfully');
        await refresh(); // Refresh the users list
        toast({
          title: "Success",
          description: "User approved successfully",
        });
      } catch (error) {
        console.error('Error approving user:', error);
        toast({
          title: "Error",
          description: "Failed to approve user: " + (error as Error).message,
          variant: "destructive",
        });
      }
    };

    const handleEditUser = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setShowEditModal(true);
    };

    return (
      <>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCog className="h-5 w-5" />
              {user.first_name} {user.last_name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 justify-between">
              <div className="flex gap-2">
                {!user.is_approved ? (
                  <Button onClick={handleApproveUser} className="bg-green-600 hover:bg-green-700">
                    Approve User
                  </Button>
                ) : (
                  <Button onClick={handleRevokeAccess} variant="destructive">
                    Revoke Access
                  </Button>
                )}
                <Button onClick={handleDeleteUser} variant="destructive">
                  Delete User
                </Button>
              </div>
              
              <Button onClick={handleEditUser} variant="outline">
                Edit User
              </Button>
            </div>

            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">User Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Platform ID</label>
                  <p className="text-sm font-mono">{user.platform_id || 'Not assigned'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <p className="text-sm">{user.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Phone</label>
                  <p className="text-sm">{user.phone || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Created</label>
                  <p className="text-sm">
                    {safeFormatDate(user.created_at, 'dd/MM/yyyy HH:mm', 'Not available')}
                  </p>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-muted-foreground">Organization</label>
                  <div className="mt-1">
                    <OrganizationCell 
                      organizationName={user.organization_name} 
                      organizationPlatformId={user.organization_platform_id} 
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Hospital</label>
                  <p className="text-sm">{user.hospital_id || 'Not assigned'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <Badge variant={user.is_approved ? 'default' : 'destructive'}>
                    {user.is_approved ? 'Approved' : 'Pending Approval'}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Privilege Level</label>
                  <Badge variant="outline" className={getPrivilegeLevelColor(user.privilege_level || '')}>
                    {user.privilege_level || 'None'}
                  </Badge>
                </div>
                {user.address && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Address</label>
                    <p className="text-sm">{user.address}</p>
                  </div>
                )}
                {user.city && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">City</label>
                    <p className="text-sm">{user.city}</p>
                  </div>
                )}
                {user.state && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">State</label>
                    <p className="text-sm">{user.state}</p>
                  </div>
                )}
                {user.postal_code && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Postal Code</label>
                    <p className="text-sm">{user.postal_code}</p>
                  </div>
                )}
                {user.emergency_contact_name && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Emergency Contact</label>
                    <p className="text-sm">{user.emergency_contact_name}</p>
                    {user.emergency_contact_phone && (
                      <p className="text-xs text-muted-foreground">{user.emergency_contact_phone}</p>
                    )}
                  </div>
                )}
                {user.notes && (
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Notes</label>
                    <p className="text-sm">{user.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Roles */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Assigned Roles
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {roles && roles.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {roles.map((role, index) => (
                        <div key={index} className="p-3 border rounded-lg flex items-center justify-between">
                          <div>
                            <div className="font-medium">{role.display_name}</div>
                            <div className="text-sm text-muted-foreground">{role.department}</div>
                            {role.hospital_id && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Hospital: {role.hospital_id}
                              </div>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={async () => {
                              try {
                                const { data, error } = await supabase.rpc('remove_user_role', {
                                  p_user_id: user.user_id,
                                  p_system_role_id: role.role_name // This might need adjustment based on the role structure
                                });

                                if (error) throw error;

                                toast({
                                  title: "Success",
                                  description: "Role removed successfully",
                                });

                                refresh();
                              } catch (error) {
                                console.error('Error removing role:', error);
                                toast({
                                  title: "Error",
                                  description: "Failed to remove role",
                                  variant: "destructive",
                                });
                              }
                            }}
                            className="hover:bg-destructive hover:text-destructive-foreground"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No roles assigned</p>
                  )}
                  
                  {/* Role Assignment Section */}
                  <div className="border-t pt-4">
                    <RoleAssignmentSection user={user} onRoleAssigned={refresh} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Permissions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Manage Permissions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <PermissionsManager user={user} onPermissionsUpdate={refresh} />
              </CardContent>
            </Card>
          </div>
        </DialogContent>

        {/* Edit User Modal */}
        {showEditModal && (
          <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
            <EditUserModal 
              user={user} 
              onClose={() => setShowEditModal(false)} 
              onSuccess={() => {
                refresh();
                setShowEditModal(false);
              }}
            />
          </Dialog>
        )}
      </>
    );
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-lg font-medium">Loading users...</p>
            <p className="text-sm text-muted-foreground">Please wait while we fetch user data</p>
          </div>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="text-red-500 mb-4">
              <p className="text-lg font-medium">Error loading users</p>
              <p className="text-sm">{error}</p>
            </div>
            <Button onClick={refresh}>Try Again</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground mt-1">Manage platform users, roles, and permissions</p>
        </div>
        <Button onClick={refresh}>
          Refresh
        </Button>
      </div>

      

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users by name, email, role, permissions, or any field..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {getRoleOptions().map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* User Directory */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            User Directory ({filteredUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('name')}
                      className="h-auto p-0 font-semibold justify-start"
                    >
                      Name
                      {getSortIcon('name')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('organization')}
                      className="h-auto p-0 font-semibold justify-start"
                    >
                      Organization
                      {getSortIcon('organization')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('entity')}
                      className="h-auto p-0 font-semibold justify-start"
                    >
                      Entities
                      {getSortIcon('entity')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('roles')}
                      className="h-auto p-0 font-semibold justify-start"
                    >
                      Role(s)
                      {getSortIcon('roles')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('status')}
                      className="h-auto p-0 font-semibold justify-start"
                    >
                      Status
                      {getSortIcon('status')}
                    </Button>
                  </TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                 {filteredUsers.map((user) => (
                   <TableRow key={user.id}>
                     <TableCell>
                       <div>
                         <div className="font-medium">{user.first_name} {user.last_name}</div>
                         <div className="text-sm text-muted-foreground">
                           ID: {user.platform_id || 'Not assigned'}
                         </div>
                       </div>
                     </TableCell>
                      <TableCell>
                        {user.organization_name ? (
                          <div className="text-sm font-medium">{user.organization_name}</div>
                        ) : (
                          <span className="text-muted-foreground text-sm">Not assigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <EntitiesCell user={user} />
                      </TableCell>
                     <TableCell>
                       <div className="flex flex-wrap gap-1">
                         {user.roles && user.roles.length > 0 ? (
                           (() => {
                             // Remove duplicates and sort roles (platform_admin first, then others)
                             const uniqueRoles = user.roles.filter((role, index, self) => 
                               index === self.findIndex(r => 
                                 r.role_name === role.role_name && r.display_name === role.display_name
                               )
                             ).sort((a, b) => {
                               const aName = a.role_name?.toLowerCase() || '';
                               const bName = b.role_name?.toLowerCase() || '';
                               if (aName.includes('platform_admin')) return -1;
                               if (bName.includes('platform_admin')) return 1;
                               if (aName.includes('admin')) return -1;
                               if (bName.includes('admin')) return 1;
                               return 0;
                             });
                             
                             return (
                               <>
                                 {uniqueRoles.slice(0, 3).map((role, index) => (
                                   <Badge 
                                     key={index} 
                                     variant={role.role_name?.includes('admin') ? 'default' : 'secondary'} 
                                     className="text-xs mb-1"
                                   >
                                     {role.display_name || role.role_name}
                                   </Badge>
                                 ))}
                                 {uniqueRoles.length > 3 && (
                                   <Badge variant="outline" className="text-xs">
                                     +{uniqueRoles.length - 3} more
                                   </Badge>
                                 )}
                               </>
                             );
                           })()
                         ) : (
                           <span className="text-sm text-muted-foreground italic">No roles assigned</span>
                         )}
                       </div>
                     </TableCell>
                     <TableCell>
                       <Badge variant={user.is_approved ? 'default' : 'destructive'}>
                         {user.is_approved ? 'Approved' : 'Pending'}
                       </Badge>
                     </TableCell>
                       <TableCell className="text-right">
                         <div className="flex items-center gap-2">
                           <Dialog>
                             <DialogTrigger asChild>
                               <Button
                                 variant="outline"
                                 size="sm"
                                 onClick={() => setSelectedUser(user)}
                               >
                                 <Eye className="h-4 w-4 mr-1" />
                                 View
                               </Button>
                             </DialogTrigger>
                             {selectedUser && <UserDetailsModal user={selectedUser} />}
                           </Dialog>
                         </div>
                       </TableCell>
                   </TableRow>
                 ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Total Users Count */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-sm text-muted-foreground">
            {loading ? (
              'Loading all users...'
            ) : (
              `Loaded ${users.length} of ${totalCount} total users`
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PlatformUserManagement;