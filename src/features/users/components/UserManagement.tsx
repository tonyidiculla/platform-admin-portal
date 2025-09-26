import React from 'react';
import { Check, X, User, Edit, UserX, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/shared/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const PlatformUserManagement = () => {
  const { toast } = useToast();
  const [platformAdmins, setPlatformAdmins] = React.useState<any[]>([]);
  const [pendingUsers, setPendingUsers] = React.useState<any[]>([]);
  const [editingAdmin, setEditingAdmin] = React.useState<any>(null);
  const [editFormData, setEditFormData] = React.useState({
    first_name: '',
    last_name: '',
    email: '',
    role_name: '',
    is_active: true
  });
  const [availableRoles, setAvailableRoles] = React.useState<any[]>([]);

  React.useEffect(() => {
    fetchPlatformAdmins();
    fetchPendingUsers();
    fetchAvailableRoles();
  }, []);

  const fetchPlatformAdmins = async () => {
    try {
      const { data, error } = await supabase.rpc('get_platform_managers');
      if (error) throw error;
      setPlatformAdmins(data || []);
    } catch (error: any) {
      console.error('Error fetching platform admins:', error);
      toast({
        title: "Error loading platform admins",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const fetchPendingUsers = async () => {
    try {
      const { data, error } = await supabase
        .rpc('get_global_user_profiles')
        .eq('is_approved', false)
        .eq('is_active', true);
      
      if (error) throw error;
      setPendingUsers(data || []);
    } catch (error: any) {
      console.error('Error fetching pending users:', error);
      toast({
        title: "Error loading pending users",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const fetchAvailableRoles = async () => {
    try {
      console.log('🔍 Fetching available roles...');
      // Fetch available roles from the database
      const { data, error } = await supabase
        .from('global.role_master_l01')
        .select('role_id, role_name')
        .eq('is_active', 'active');
      
      if (error) throw error;
      console.log('✅ Roles fetched successfully:', data);
      setAvailableRoles(data || []);
    } catch (error: any) {
      console.error('❌ Error fetching roles:', error);
      // Set default roles if fetch fails
      const defaultRoles = [
        { role_id: '1', role_name: 'Platform Admin' },
        { role_id: '2', role_name: 'Super Admin' },
        { role_id: '3', role_name: 'System Admin' }
      ];
      console.log('🔄 Using default roles:', defaultRoles);
      setAvailableRoles(defaultRoles);
    }
  };

  const handleApproveUser = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .rpc('update_user_approval_status', {
          target_user_id: userId,
          approved: true
        });

      if (error) throw error;

      toast({
        title: "User approved",
        description: "User has been approved and can now access the platform"
      });
      
      fetchPendingUsers();
      fetchPlatformAdmins();
    } catch (error: any) {
      console.error('Error approving user:', error);
      toast({
        title: "Error approving user",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleRejectUser = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .rpc('update_user_approval_status', {
          target_user_id: userId,
          approved: false
        });

      if (error) throw error;

      toast({
        title: "User rejected",
        description: "User access has been denied"
      });
      
      fetchPendingUsers();
    } catch (error: any) {
      console.error('Error rejecting user:', error);
      toast({
        title: "Error rejecting user",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleEditAdmin = (admin: any) => {
    console.log('🔧 Opening edit modal for admin:', admin);
    console.log('📋 Available roles:', availableRoles);
    
    setEditingAdmin(admin);
    setEditFormData({
      first_name: admin.first_name || '',
      last_name: admin.last_name || '',
      email: admin.email || '',
      role_name: admin.role_name || '',
      is_active: admin.is_active || true
    });
    
    console.log('📝 Edit form data set:', {
      first_name: admin.first_name || '',
      last_name: admin.last_name || '',
      email: admin.email || '',
      role_name: admin.role_name || '',
      is_active: admin.is_active || true
    });
  };

  const handleCloseEditModal = () => {
    setEditingAdmin(null);
    setEditFormData({
      first_name: '',
      last_name: '',
      email: '',
      role_name: '',
      is_active: true
    });
  };

  const handleUpdateAdmin = async () => {
    if (!editingAdmin) return;

    try {
      // Update the user profile
      const { error: profileError } = await supabase
        .rpc('update_user_profile', {
          target_user_id: editingAdmin.user_id,
          new_first_name: editFormData.first_name,
          new_last_name: editFormData.last_name,
          new_email: editFormData.email,
          new_is_active: editFormData.is_active
        });

      if (profileError) throw profileError;

      // Update the user role if it changed
      if (editFormData.role_name !== editingAdmin.role_name) {
        const { error: roleError } = await supabase
          .rpc('update_user_role', {
            target_user_id: editingAdmin.user_id,
            new_role_name: editFormData.role_name
          });

        if (roleError) throw roleError;
      }

      toast({
        title: "Admin updated",
        description: "Platform administrator details have been updated successfully"
      });
      
      handleCloseEditModal();
      fetchPlatformAdmins();
    } catch (error: any) {
      console.error('Error updating admin:', error);
      toast({
        title: "Error updating admin",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleDeactivateAdmin = async (adminId: string, adminEmail: string) => {
    try {
      const { error } = await supabase
        .rpc('deactivate_user_account', {
          target_user_id: adminId
        });

      if (error) throw error;

      toast({
        title: "Admin deactivated",
        description: `Administrator ${adminEmail} has been deactivated successfully`
      });
      
      fetchPlatformAdmins();
    } catch (error: any) {
      console.error('Error deactivating admin:', error);
      toast({
        title: "Error deactivating admin",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleDeleteAdmin = async (adminId: string, adminEmail: string) => {
    try {
      const { error } = await supabase
        .rpc('permanently_delete_user', {
          target_user_id: adminId
        });

      if (error) throw error;

      toast({
        title: "Admin deleted",
        description: `Administrator ${adminEmail} has been permanently deleted`
      });
      
      fetchPlatformAdmins();
    } catch (error: any) {
      console.error('Error deleting admin:', error);
      toast({
        title: "Error deleting admin",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Platform Admin Users Management
          </CardTitle>
          <CardDescription>
            Manage platform administrators and approve pending user registrations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
        {/* Pending Users Section */}
        {pendingUsers.length > 0 && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-medium text-orange-600">Pending Approval ({pendingUsers.length})</h3>
            </div>
            
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingUsers.map((user) => (
                  <TableRow key={user.user_id}>
                    <TableCell className="font-medium">
                      {user.first_name} {user.last_name}
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      {new Date(user.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="space-x-2">
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => handleApproveUser(user.user_id)}
                        className="bg-green-600 hover:bg-green-700"
                        title="Approve User"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRejectUser(user.user_id)}
                        title="Reject User"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Current Platform Admins */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium">Current Platform Admins</h3>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {platformAdmins.length > 0 ? (
              platformAdmins.map((admin) => (
                 <TableRow key={admin.user_id}>
                   <TableCell className="font-medium">
                     {admin.first_name} {admin.last_name}
                   </TableCell>
                   <TableCell>{admin.email}</TableCell>
                   <TableCell>
                     <Badge variant="secondary">{admin.role_name}</Badge>
                   </TableCell>
                   <TableCell>
                     <Badge variant={admin.is_active ? 'default' : 'secondary'}>
                       {admin.is_active ? 'Active' : 'Inactive'}
                     </Badge>
                   </TableCell>
                   <TableCell>
                     <div className="flex items-center gap-1">
                       <Button 
                         size="sm" 
                         variant="outline"
                         disabled={admin.email === 'tony@fusionduotech.com'}
                         onClick={() => handleEditAdmin(admin)}
                         title={admin.email === 'tony@fusionduotech.com' ? 'Protected Account' : 'Edit Administrator'}
                       >
                         {admin.email === 'tony@fusionduotech.com' ? (
                           'Protected'
                         ) : (
                           <Edit className="h-4 w-4" />
                         )}
                       </Button>
                       
                       {admin.email !== 'tony@fusionduotech.com' && (
                         <>
                           <AlertDialog>
                             <AlertDialogTrigger asChild>
                               <Button 
                                 size="sm" 
                                 variant="outline"
                                 className="text-orange-600 hover:text-orange-700"
                                 title="Deactivate Administrator"
                               >
                                 <UserX className="h-4 w-4" />
                               </Button>
                             </AlertDialogTrigger>
                             <AlertDialogContent>
                               <AlertDialogHeader>
                                 <AlertDialogTitle>Deactivate Administrator</AlertDialogTitle>
                                 <AlertDialogDescription>
                                   Are you sure you want to deactivate {admin.first_name} {admin.last_name} ({admin.email})? 
                                   This will disable their access to the platform. This action can be reversed by reactivating their account.
                                 </AlertDialogDescription>
                               </AlertDialogHeader>
                               <AlertDialogFooter>
                                 <AlertDialogCancel>Cancel</AlertDialogCancel>
                                 <AlertDialogAction 
                                   onClick={() => handleDeactivateAdmin(admin.user_id, admin.email)}
                                   className="bg-orange-600 text-white hover:bg-orange-700"
                                 >
                                   Deactivate
                                 </AlertDialogAction>
                               </AlertDialogFooter>
                             </AlertDialogContent>
                           </AlertDialog>

                           <AlertDialog>
                             <AlertDialogTrigger asChild>
                               <Button 
                                 size="sm" 
                                 variant="outline"
                                 className="text-destructive hover:text-destructive"
                                 title="Permanently Delete Administrator"
                               >
                                 <Trash2 className="h-4 w-4" />
                               </Button>
                             </AlertDialogTrigger>
                             <AlertDialogContent>
                               <AlertDialogHeader>
                                 <AlertDialogTitle>Permanently Delete Administrator</AlertDialogTitle>
                                 <AlertDialogDescription className="space-y-2">
                                   <p className="text-destructive font-medium">⚠️ WARNING: This action cannot be undone!</p>
                                   <p>
                                     Are you sure you want to permanently delete {admin.first_name} {admin.last_name} ({admin.email})? 
                                     This will completely remove their profile and all associated data from the system.
                                   </p>
                                   <p className="text-sm text-muted-foreground">
                                     Consider using "Deactivate" instead if you want to preserve their data and potentially reactivate them later.
                                   </p>
                                 </AlertDialogDescription>
                               </AlertDialogHeader>
                               <AlertDialogFooter>
                                 <AlertDialogCancel>Cancel</AlertDialogCancel>
                                 <AlertDialogAction 
                                   onClick={() => handleDeleteAdmin(admin.user_id, admin.email)}
                                   className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                 >
                                   Permanently Delete
                                 </AlertDialogAction>
                               </AlertDialogFooter>
                             </AlertDialogContent>
                           </AlertDialog>
                         </>
                       )}
                     </div>
                   </TableCell>
                 </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No platform administrators found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        </div>
      </CardContent>
    </Card>

    {/* Edit Admin Modal */}
    <Dialog open={!!editingAdmin} onOpenChange={handleCloseEditModal}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Platform Administrator</DialogTitle>
          <DialogDescription>
            Update the administrator's details. Changes will be saved to their profile.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="first_name" className="text-right">
              First Name
            </Label>
            <Input
              id="first_name"
              value={editFormData.first_name}
              onChange={(e) => setEditFormData(prev => ({ ...prev, first_name: e.target.value }))}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="last_name" className="text-right">
              Last Name
            </Label>
            <Input
              id="last_name"
              value={editFormData.last_name}
              onChange={(e) => setEditFormData(prev => ({ ...prev, last_name: e.target.value }))}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={editFormData.email}
              onChange={(e) => setEditFormData(prev => ({ ...prev, email: e.target.value }))}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="role" className="text-right">
              Role
            </Label>
            <Select
              key={`role-select-${editingAdmin?.user_id}`}
              value={editFormData.role_name || ''}
              onValueChange={(value) => {
                console.log('🔄 Role changed to:', value);
                setEditFormData(prev => ({ ...prev, role_name: value }));
              }}
            >
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a role">
                  {editFormData.role_name || 'Select a role'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {availableRoles.length > 0 ? (
                  availableRoles.map((role) => (
                    <SelectItem key={role.role_id} value={role.role_name}>
                      {role.role_name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="" disabled>Loading roles...</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="text-right">
              Status
            </Label>
            <Select
              value={editFormData.is_active ? 'active' : 'inactive'}
              onValueChange={(value) => setEditFormData(prev => ({ ...prev, is_active: value === 'active' }))}
            >
              <SelectTrigger className="col-span-3">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleCloseEditModal}>
            Cancel
          </Button>
          <Button onClick={handleUpdateAdmin}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
};

export default PlatformUserManagement;