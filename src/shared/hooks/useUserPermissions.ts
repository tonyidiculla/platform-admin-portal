import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useEntity } from '@/shared/contexts/EntityContext';

export interface UserPermission {
  permission_name: string;
  module_name: string;
  permission_type: 'read' | 'write' | 'admin' | 'restricted' | 'no_access';
  role_name: string;
  department: string;
}

export interface UserRole {
  role_id: string;
  role_name: string;
  display_name: string;
  department: string;
  category: string;
  level: number;
  hospital_id: string;
}

export const useUserPermissions = (userId?: string) => {
  const [permissions, setPermissions] = useState<UserPermission[]>([]);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { selectedEntityId } = useEntity();

  useEffect(() => {
    if (!userId) {
      setPermissions([]);
      setRoles([]);
      setLoading(false);
      return;
    }

    fetchUserPermissions();
  }, [userId, selectedEntityId]);

  const fetchUserPermissions = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user permissions
      const { data: permissionsData, error: permissionsError } = await supabase
        .rpc('get_user_permissions', {
          p_user_id: userId,
          p_hospital_id: selectedEntityId
        });

      if (permissionsError) throw permissionsError;

      // Get user roles
      const { data: rolesData, error: rolesError } = await supabase
        .rpc('get_user_roles', {
          p_user_id: userId,
          p_hospital_id: selectedEntityId
        });

      if (rolesError) throw rolesError;

      setPermissions((permissionsData || []) as UserPermission[]);
      setRoles((rolesData || []) as UserRole[]);
    } catch (err) {
      console.error('Error fetching user permissions:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch permissions');
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (permissionName: string): boolean => {
    return permissions.some(p => p.permission_name === permissionName);
  };

  const hasModuleAccess = (moduleName: string, accessType?: string): boolean => {
    const modulePermissions = permissions.filter(p => p.module_name === moduleName);
    
    if (!accessType) {
      return modulePermissions.length > 0;
    }

    return modulePermissions.some(p => p.permission_type === accessType);
  };

  const getModulePermissionType = (moduleName: string): string | null => {
    const modulePermissions = permissions.filter(p => p.module_name === moduleName);
    
    if (modulePermissions.length === 0) return null;

    // Return the highest permission level
    const permissionHierarchy = ['no_access', 'restricted', 'read', 'write', 'admin'];
    const highestPermission = modulePermissions.reduce((highest, current) => {
      const currentIndex = permissionHierarchy.indexOf(current.permission_type);
      const highestIndex = permissionHierarchy.indexOf(highest.permission_type);
      return currentIndex > highestIndex ? current : highest;
    });

    return highestPermission.permission_type;
  };

  // HMS Module Access Methods (using new hybrid system)
  const hasHMSModuleAccess = async (moduleName: string): Promise<boolean> => {
    if (!userId) return false;
    
    const { data, error } = await supabase
      .rpc('user_has_module_access', {
        p_user_id: userId,
        p_module_name: moduleName,
        p_hospital_id: selectedEntityId
      });
      
    if (error) {
      console.error('Error checking HMS module access:', error);
      return false;
    }
    
    return data || false;
  };

  const hasHMSModulePermission = async (moduleName: string, permission: string): Promise<boolean> => {
    if (!userId) return false;
    
    const { data, error } = await supabase
      .rpc('user_has_module_permission', {
        p_user_id: userId,
        p_module_name: moduleName,
        p_permission: permission,
        p_hospital_id: selectedEntityId
      });
      
    if (error) {
      console.error('Error checking HMS module permission:', error);
      return false;
    }
    
    return data || false;
  };

  const hasRole = (roleName: string): boolean => {
    return roles.some(r => r.role_name === roleName);
  };

  const hasRoleInDepartment = (department: string): boolean => {
    return roles.some(r => r.department === department);
  };

  const getHighestRoleLevel = (): number => {
    if (roles.length === 0) return 0;
    return Math.max(...roles.map(r => r.level));
  };

  return {
    permissions,
    roles,
    loading,
    error,
    hasPermission,
    hasModuleAccess,
    getModulePermissionType,
    hasHMSModuleAccess,
    hasHMSModulePermission,
    hasRole,
    hasRoleInDepartment,
    getHighestRoleLevel,
    refetch: fetchUserPermissions
  };
};

export const useCurrentUserPermissions = () => {
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id || null);
    };

    getCurrentUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setCurrentUserId(session?.user?.id || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return useUserPermissions(currentUserId || undefined);
};