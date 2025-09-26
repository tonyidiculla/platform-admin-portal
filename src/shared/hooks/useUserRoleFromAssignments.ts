import { useState, useEffect } from 'react';

export interface UserRoleInfo {
  role: string;
  isGlobalRole: boolean;
  hospitalId?: string;
  hospitalName?: string;
  organizationId?: string;
  organizationName?: string;
}

export const useUserRoleFromAssignments = () => {
  const [userRole, setUserRole] = useState<UserRoleInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserRole = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Temporarily disabled - return default role
      console.log('🔧 useUserRoleFromAssignments: User role fetching temporarily disabled');
      
      setUserRole({
        role: 'platform_admin',
        isGlobalRole: true
      });
      
    } catch (err) {
      console.error('Error fetching user role:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch user role');
      setUserRole(null);
    } finally {
      setLoading(false);
    }
  };

  return {
    userRole,
    loading,
    error,
    fetchUserRole,
    refresh: fetchUserRole
  };
};

// Export hook for fetching users with roles
export const useUsersWithRoles = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { supabase } = await import('@/integrations/supabase/client');
      
      console.log('🔧 Fetching users with organization data...');
      
      // Fetch profiles data using RPC to access global schema
      const { data: profilesData, error: profilesError } = await supabase
        .rpc('get_global_user_profiles');

      console.log('🔧 Profiles Data:', profilesData);
      console.log('🔧 Profiles Count:', profilesData?.length);

      if (profilesError) {
        console.error('🔧 Profiles Error:', profilesError);
        throw profilesError;
      }

      // Fetch entity assignments using user_id instead of profile_id
      const { data: entityAssignments, error: entityError } = await supabase
        .from('role_to_employee_assignments')
        .select(`
          *,
          entity_master_l01!inner(
            id,
            name,
            entity_type,
            entity_platform_id,
            organization_platform_id
          )
        `);

      if (entityError) {
        console.error('🔧 Entity Error:', entityError);
      }

      // Fetch platform roles
      const { data: platformRoles, error: rolesError } = await supabase
        .from('user_role_assignments')
        .select(`
          *,
          platform_roles(
            id,
            role_name,
            display_name
          )
        `);

      if (rolesError) {
        console.error('🔧 Roles Error:', rolesError);
      }

      // Transform and combine the data
      const usersWithRoles = (profilesData || []).map((profile: any) => {
        // Find entity assignment for this user using user_id
        const entityAssignment = entityAssignments?.find(
          (assignment: any) => assignment.user_id === profile.user_id
        );
        
        // Find platform role for this user
        const platformRole = platformRoles?.find(
          (role: any) => role.user_id === profile.user_id
        );

        return {
          id: profile.user_id,
          user_id: profile.user_id,
          user_platform_id: profile.user_platform_id,
          first_name: profile.first_name,
          last_name: profile.last_name,
          email: profile.email,
          phone: profile.phone,
          is_approved: profile.is_approved,
          is_active: profile.is_active,
          
          // Platform role information
          platform_role_id: platformRole?.platform_roles?.id,
          platform_role_name: platformRole?.platform_roles?.role_name,
          platform_role_display: platformRole?.platform_roles?.display_name,
          
          // Entity assignment information from entity_master_l01
          entity_id: entityAssignment?.entity_master_l01?.id,
          entity_name: entityAssignment?.entity_master_l01?.name,
          entity_type: entityAssignment?.entity_master_l01?.entity_type,
          entity_platform_id: entityAssignment?.entity_master_l01?.entity_platform_id,
          organization_platform_id: entityAssignment?.entity_master_l01?.organization_platform_id,
          
          // Employee role information
          employee_role: entityAssignment?.employee_role,
          employee_job_title: entityAssignment?.job_title,
          professional_email: entityAssignment?.professional_email,
          professional_phone: entityAssignment?.professional_phone,
          employment_start_date: entityAssignment?.employment_start_date,
          employment_end_date: entityAssignment?.employment_end_date,
          
          created_at: profile.created_at,
          updated_at: profile.updated_at
        };
      });
      
      setUsers(usersWithRoles);
      setTotalCount(usersWithRoles.length);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch users');
      setUsers([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    loading,
    error,
    totalCount,
    refresh: fetchUsers
  };
};