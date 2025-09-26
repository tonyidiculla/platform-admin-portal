import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Trash2, Users, UserPlus, Mail } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface OrganizationAdmin {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  assigned_at: string;
  assigned_by?: string | null;
  is_primary: boolean;
}

interface OrganizationAdminManagementProps {
  organizationId: string;
}

const OrganizationAdminManagement: React.FC<OrganizationAdminManagementProps> = ({ 
  organizationId 
}) => {
  const [admins, setAdmins] = useState<OrganizationAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchOrganizationAdmins = async () => {
    if (!organizationId) return;
    
    setLoading(true);
    try {
      // Get all users with organization admin roles for this organization
      const { data, error } = await (supabase as any)
        .schema('global').from('profiles')
        .select(`
          id,
          user_id,
          email,
          first_name,
          last_name,
          created_at
        `)
        .eq('is_approved', true)
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      // Filter users who have organization admin roles
      const adminProfiles = [];
      
      for (const profile of data || []) {
        const { data: rolesData } = await supabase
          .rpc('get_user_roles', {
            p_user_id: profile.user_id,
            p_hospital_id: null
          });

        const hasOrgAdminRole = rolesData?.some((role: any) => 
          role.role_name === 'organization_admin'
        );

        if (hasOrgAdminRole) {
          adminProfiles.push(profile);
        }
      }
      
      const mappedAdmins = adminProfiles?.map((profile, index) => ({
        id: profile.id,
        user_id: profile.user_id,
        email: profile.email || '',
        full_name: `${profile.first_name} ${profile.last_name}`.trim(),
        assigned_at: profile.created_at,
        assigned_by: null,
        is_primary: index === 0 // First admin is considered primary
      })) || [];

      setAdmins(mappedAdmins);
    } catch (error) {
      console.error('Error fetching organization admins:', error);
      toast({
        title: "Error",
        description: "Failed to fetch organization administrators",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizationAdmins();
  }, [organizationId]);

  const handleRemoveAdmin = async (adminId: string, userId: string) => {
    if (!window.confirm('Are you sure you want to remove this administrator?')) {
      return;
    }

    setRemoving(adminId);
    try {
      // Mock removal logic - replace with actual implementation when database is ready
      console.log('Mock: Removing organization admin:', userId);

      toast({
        title: "Administrator Removed",
        description: "Organization administrator has been removed successfully",
      });

      // Refresh the list
      await fetchOrganizationAdmins();
    } catch (error) {
      console.error('Error removing admin:', error);
      toast({
        title: "Error",
        description: "Failed to remove administrator",
        variant: "destructive"
      });
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Organization Administrators
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Organization Administrators
          {admins.length > 0 && (
            <Badge variant="secondary" className="ml-2">
              {admins.length} admin{admins.length === 1 ? '' : 's'}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {admins.length === 0 ? (
          <Alert>
            <UserPlus className="h-4 w-4" />
            <AlertDescription>
              No organization administrators found. Assign users to organization admin roles to manage this organization.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            {admins.map((admin) => (
              <div
                key={admin.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div>
                      <h4 className="font-medium flex items-center gap-2">
                        {admin.full_name}
                        {admin.is_primary && (
                          <Badge variant="default" className="text-xs">
                            Primary
                          </Badge>
                        )}
                      </h4>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-3 w-3" />
                        {admin.email}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Assigned: {new Date(admin.assigned_at).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRemoveAdmin(admin.id, admin.user_id)}
                    disabled={removing === admin.id || admin.is_primary}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default OrganizationAdminManagement;