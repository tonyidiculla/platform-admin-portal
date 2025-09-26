import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  UserPlus, 
  Shield, 
  Edit, 
  Trash2, 
  Mail, 
  Crown, 
  User, 
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Check,
  X
} from 'lucide-react';

interface PlatformAdmin {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: string;
  status: 'active' | 'inactive' | 'pending';
  last_login: string | null;
  created_at: string;
  permissions: string[];
  is_super_admin: boolean;
}

interface NewAdminForm {
  email: string;
  full_name: string;
  role: 'platform_admin' | 'platform_manager';
  permissions: string[];
}

const PlatformAdminManagement: React.FC = () => {
  const [admins, setAdmins] = useState<PlatformAdmin[]>([]);
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState<NewAdminForm>({
    email: '',
    full_name: '',
    role: 'platform_admin',
    permissions: []
  });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const availablePermissions = [
    'manage_users',
    'manage_organizations', 
    'manage_billing',
    'manage_settings',
    'view_analytics',
    'manage_integrations',
    'manage_security',
    'system_maintenance'
  ];

  useEffect(() => {
    fetchPlatformAdmins();
    fetchPendingUsers();
  }, []);

  const fetchPlatformAdmins = async () => {
    setLoading(true);
    try {
      // Mock data for now - in real implementation would fetch from database
      const mockAdmins: PlatformAdmin[] = [
        {
          id: '1',
          user_id: 'user1',
          email: 'admin@platform.com',
          full_name: 'Platform Administrator',
          role: 'platform_admin',
          status: 'active',
          last_login: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          permissions: ['manage_users', 'manage_organizations', 'manage_settings', 'view_analytics'],
          is_super_admin: true
        },
        {
          id: '2',
          user_id: 'user2', 
          email: 'manager@platform.com',
          full_name: 'Platform Manager',
          role: 'platform_manager',
          status: 'active',
          last_login: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          permissions: ['manage_users', 'view_analytics'],
          is_super_admin: false
        }
      ];
      
      setAdmins(mockAdmins);
    } catch (error) {
      console.error('Error fetching platform admins:', error);
      toast({
        title: "Error",
        description: "Failed to load platform administrators",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingUsers = async () => {
    try {
      // Mock pending users data - in real implementation would fetch from database
      const mockPendingUsers = [
        {
          user_id: 'pending1',
          first_name: 'John',
          last_name: 'Doe',
          email: 'john.doe@example.com',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          user_id: 'pending2',
          first_name: 'Jane',
          last_name: 'Smith',
          email: 'jane.smith@example.com',
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];
      
      setPendingUsers(mockPendingUsers);
    } catch (error) {
      console.error('Error fetching pending users:', error);
      toast({
        title: "Error",
        description: "Failed to load pending users",
        variant: "destructive"
      });
    }
  };

  const handleApproveUser = async (userId: string) => {
    try {
      // Mock approval - in real implementation would call API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPendingUsers(prev => prev.filter(user => user.user_id !== userId));
      
      toast({
        title: "User Approved",
        description: "User has been approved and can now access the platform",
      });
    } catch (error) {
      console.error('Error approving user:', error);
      toast({
        title: "Error",
        description: "Failed to approve user",
        variant: "destructive"
      });
    }
  };

  const handleRejectUser = async (userId: string) => {
    try {
      // Mock rejection - in real implementation would call API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPendingUsers(prev => prev.filter(user => user.user_id !== userId));
      
      toast({
        title: "User Rejected",
        description: "User registration has been rejected",
      });
    } catch (error) {
      console.error('Error rejecting user:', error);
      toast({
        title: "Error",
        description: "Failed to reject user",
        variant: "destructive"
      });
    }
  };

  const handleAddAdmin = async () => {
    if (!newAdmin.email || !newAdmin.full_name) {
      toast({
        title: "Validation Error",
        description: "Email and full name are required",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      // Mock save - in real implementation would save to database
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockNewAdmin: PlatformAdmin = {
        id: Date.now().toString(),
        user_id: `user${Date.now()}`,
        email: newAdmin.email,
        full_name: newAdmin.full_name,
        role: newAdmin.role,
        status: 'pending',
        last_login: null,
        created_at: new Date().toISOString(),
        permissions: newAdmin.permissions,
        is_super_admin: false
      };

      setAdmins(prev => [...prev, mockNewAdmin]);
      setDialogOpen(false);
      setNewAdmin({
        email: '',
        full_name: '',
        role: 'platform_admin',
        permissions: []
      });

      toast({
        title: "Admin Added",
        description: "Platform administrator has been added successfully",
      });
    } catch (error) {
      console.error('Error adding admin:', error);
      toast({
        title: "Error",
        description: "Failed to add platform administrator",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveAdmin = async (adminId: string) => {
    if (!window.confirm('Are you sure you want to remove this administrator?')) {
      return;
    }

    try {
      // Mock removal - in real implementation would remove from database
      setAdmins(prev => prev.filter(admin => admin.id !== adminId));
      
      toast({
        title: "Admin Removed",
        description: "Platform administrator has been removed",
      });
    } catch (error) {
      console.error('Error removing admin:', error);
      toast({
        title: "Error",
        description: "Failed to remove administrator",
        variant: "destructive"
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'inactive':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'default',
      inactive: 'destructive', 
      pending: 'secondary'
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || 'outline'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <Card>
            <CardContent className="p-6">
              <div className="h-4 bg-gray-300 rounded w-1/4 mb-4"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-300 rounded"></div>
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Platform Admin Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center p-6">
            <Shield className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <div className="text-2xl font-bold">{admins.length}</div>
              <div className="text-sm text-muted-foreground">Total Admins</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="flex items-center p-6">
            <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <div className="text-2xl font-bold">{admins.filter(a => a.status === 'active').length}</div>
              <div className="text-sm text-muted-foreground">Active Admins</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="flex items-center p-6">
            <Crown className="h-8 w-8 text-yellow-600 mr-3" />
            <div>
              <div className="text-2xl font-bold">{admins.filter(a => a.is_super_admin).length}</div>
              <div className="text-sm text-muted-foreground">Super Admins</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Platform Admins Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Platform Administrators
              </CardTitle>
              <CardDescription>
                Manage platform administrators and their permissions
              </CardDescription>
            </div>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Admin
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add Platform Administrator</DialogTitle>
                  <DialogDescription>
                    Add a new platform administrator with specific permissions
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newAdmin.email}
                      onChange={(e) => setNewAdmin(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="admin@example.com"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name</Label>
                    <Input
                      id="full_name"
                      value={newAdmin.full_name}
                      onChange={(e) => setNewAdmin(prev => ({ ...prev, full_name: e.target.value }))}
                      placeholder="John Doe"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select 
                      value={newAdmin.role} 
                      onValueChange={(value: 'platform_admin' | 'platform_manager') => 
                        setNewAdmin(prev => ({ ...prev, role: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="platform_admin">Platform Admin</SelectItem>
                        <SelectItem value="platform_manager">Platform Manager</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Permissions</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {availablePermissions.map(permission => (
                        <label key={permission} className="flex items-center space-x-2 text-sm">
                          <input
                            type="checkbox"
                            checked={newAdmin.permissions.includes(permission)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setNewAdmin(prev => ({ 
                                  ...prev, 
                                  permissions: [...prev.permissions, permission] 
                                }));
                              } else {
                                setNewAdmin(prev => ({ 
                                  ...prev, 
                                  permissions: prev.permissions.filter(p => p !== permission) 
                                }));
                              }
                            }}
                            className="rounded"
                          />
                          <span className="text-xs">{permission.replace('_', ' ')}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddAdmin} disabled={saving}>
                      {saving ? "Adding..." : "Add Admin"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Administrator</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {admins.map((admin) => (
                <TableRow key={admin.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={`https://avatar.vercel.sh/${admin.email}`} />
                        <AvatarFallback>
                          {admin.full_name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          {admin.full_name}
                          {admin.is_super_admin && <Crown className="h-4 w-4 text-yellow-500" />}
                        </div>
                        <div className="text-sm text-muted-foreground">{admin.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{admin.role.replace('_', ' ')}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(admin.status)}
                      {getStatusBadge(admin.status)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {admin.last_login 
                      ? new Date(admin.last_login).toLocaleDateString()
                      : 'Never'
                    }
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {admin.permissions.slice(0, 2).map(permission => (
                        <Badge key={permission} variant="secondary" className="text-xs">
                          {permission.replace('_', ' ')}
                        </Badge>
                      ))}
                      {admin.permissions.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{admin.permissions.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleRemoveAdmin(admin.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {admins.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No platform administrators found
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Platform Admin Users */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pending Platform Admin Users
          </CardTitle>
          <CardDescription>
            Review and approve pending platform administrator requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Organization</TableHead>
                <TableHead>Requested Permissions</TableHead>
                <TableHead>Request Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {user.role}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{user.email}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{user.organization}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {user.requestedPermissions.slice(0, 2).map(permission => (
                        <Badge key={permission} variant="outline" className="text-xs">
                          {permission.replace('_', ' ')}
                        </Badge>
                      ))}
                      {user.requestedPermissions.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{user.requestedPermissions.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {new Date(user.requestDate).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApproveUser(user.id)}
                        className="h-8 bg-green-600 hover:bg-green-700"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRejectUser(user.id)}
                        className="h-8 text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <X className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {pendingUsers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No pending platform administrator requests
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Notice */}
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          Platform administrators have extensive system access. Only grant these permissions to trusted users.
          All administrative actions are logged for security purposes.
        </AlertDescription>
      </Alert>
    </div>
  );
};

export default PlatformAdminManagement;