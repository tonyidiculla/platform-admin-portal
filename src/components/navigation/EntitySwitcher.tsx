import React, { useEffect, useState } from 'react';
import { ChevronDown, Building2, Hospital, Store, ShoppingBag, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useNavigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/shared/contexts/AuthContext';
import { useEntity } from '@/shared/contexts/EntityContext';
import { usePlatformData } from '@/shared/hooks/usePlatformData';
import { useOrganization } from '@/shared/contexts/OrganizationContext';

interface AccessibleEntity {
  id: string;
  entity_id: string;
  entity_name: string;
  entity_type: 'organization' | 'hospital' | 'store' | 'estore' | 'physical_store';
  entity_platform_id: string;
  organization_id?: string;
  organization_platform_id?: string;
}

interface EntityItem {
  id: string;
  name: string;
  platform_id?: string;
  type: 'hospital' | 'store';
  currency?: string;
  language?: string;
}

const UniversalEntitySwitcher = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { user, privilegeLevel, basePrivilegeLevel } = useAuth();
  const { selectedEntityId, selectedEntityType, entityName, setSelectedEntity } = useEntity();
  const { hospitals: platformHospitals, stores: platformStores, loading: platformLoading, selectedOrganizationId, isPlatformAdmin, selectOrganization } = usePlatformData();
  const { settings: organizationSettings } = useOrganization();
  
  const [entities, setEntities] = useState<AccessibleEntity[]>([]);
  const [loading, setLoading] = useState(false);

  // Determine context
  const isOrganizationContext = location.pathname.startsWith('/org-') || location.pathname === '/org-home';
  const isPlatformContext = location.pathname.startsWith('/platform-');
  const organizationId = params.organizationId || organizationSettings?.organizationId;
  
  // Get current organization from URL params if in organization context
  const [searchParams] = useSearchParams();
  const urlOrgId = params.organizationId || searchParams.get('orgId');
  const currentOrgId = urlOrgId || selectedOrganizationId;

  useEffect(() => {
    if (user) {
      fetchAccessibleEntities();
    }
  }, [user, privilegeLevel, isOrganizationContext, isPlatformContext]);

  // Show for all authenticated users
  if (!user) {
    return null;
  }

  const fetchAccessibleEntities = async () => {
    setLoading(true);
    try {
      console.log('🚀 PlatformEntitySwitcher: fetchAccessibleEntities starting...');
      
      // Use the CRUD function with proper parameters
      const { data, error } = await supabase.rpc('crud_entity_master_l01_function', {
        operation: 'READ'
      });

      if (error) {
        console.error('❌ Error fetching entities:', error);
        throw error;
      }

      console.log('📊 PlatformEntitySwitcher: Raw data from CRUD function:', data);
      
      // Extract entities array from CRUD function response
      const entities = data?.data || [];
      
      // Filter for active entities only and map to the expected format
      const mappedEntities: AccessibleEntity[] = entities
        .filter(entity => entity.is_active === 'active')
        .map(entity => ({
          id: entity.id, // Primary key from database
          entity_id: entity.entity_id, // Entity UUID field  
          entity_name: entity.entity_name || 'Unnamed Entity',
          entity_type: entity.entity_type as 'organization' | 'hospital' | 'store' | 'estore' | 'physical_store',
          entity_platform_id: entity.entity_platform_id,
          organization_id: entity.organization_id,
          organization_platform_id: entity.organization_platform_id
        }));

      console.log('🔄 PlatformEntitySwitcher: Mapped entities:', mappedEntities);
      setEntities(mappedEntities);
    } catch (error) {
      console.error('Error fetching accessible entities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'organization':
        return <Building2 className="h-4 w-4 text-blue-600" />;
      case 'hospital':
        return <Hospital className="h-4 w-4 text-green-600" />;
      case 'store':
        return <Store className="h-4 w-4 text-purple-600" />;
      case 'estore':
        return <ShoppingBag className="h-4 w-4 text-orange-600" />;
      default:
        return <Building2 className="h-4 w-4 text-gray-600" />;
    }
  };

  const getNavigationRoute = (entity: AccessibleEntity) => {
    switch (entity.entity_type) {
      case 'organization':
        return `/org-home?orgId=${entity.entity_id}`;
      case 'hospital':
        return `/hms-home?entityId=${entity.entity_id}`;
      case 'store':
      case 'physical_store':
        return `/physical-store?entityId=${entity.entity_id}`;
      case 'estore':
        return `/estore?entityId=${entity.entity_id}`;
      default:
        return '/';
    }
  };

  const handleEntitySelect = async (entity: AccessibleEntity) => {
    // For context switching (navigation)
    if (isPlatformContext || isOrganizationContext || entity.entity_type === 'organization') {
      const route = getNavigationRoute(entity);
      
      // If selecting an organization, update the global state
      if (entity.entity_type === 'organization' && selectOrganization) {
        console.log('🔄 PlatformEntitySwitcher: Selecting organization:', entity.entity_id);
        await selectOrganization(entity.entity_id);
      }
      
      navigate(route);
    } else {
      // For entity context switching (within HMS/store)
      if (entity.entity_type === 'hospital' || entity.entity_type === 'store') {
        setSelectedEntity(entity.entity_id, entity.entity_type as 'hospital' | 'store');
      }
    }
  };

  const handleOrganizationSelect = async (orgId: string) => {
    if (isPlatformAdmin && selectOrganization) {
      console.log('🔄 PlatformEntitySwitcher: Selecting organization via handleOrganizationSelect:', orgId);
      await selectOrganization(orgId);
      navigate(`/org-home?orgId=${orgId}`);
    }
  };

  const groupedEntities = entities.reduce((acc, entity) => {
    if (!acc[entity.entity_type]) {
      acc[entity.entity_type] = [];
    }
    acc[entity.entity_type].push(entity);
    return acc;
  }, {} as Record<string, AccessibleEntity[]>);

  const getEntityTypeLabel = (type: string) => {
    switch (type) {
      case 'organization':
        return 'Organizations';
      case 'hospital':
        return 'Hospitals';
      case 'store':
        return 'Physical Stores';
      case 'estore':
        return 'E-Stores';
      default:
        return type;
    }
  };

  // Determine button icon and text based on context
  const getButtonContent = () => {
    if (isPlatformContext) {
      return { icon: <Settings className="h-3 w-3" />, text: "Switch Context" };
    }
    if (isOrganizationContext) {
      // Find current organization name from entities or URL context
      const currentOrg = entities.find(e => e.entity_type === 'organization' && e.entity_id === currentOrgId);
      const orgName = currentOrg?.entity_name || organizationSettings?.organizationName || 'Switch Organization';
      return { icon: <Building2 className="h-3 w-3" />, text: orgName };
    }
    // Entity context
    if (selectedEntityType === 'hospital') {
      return { icon: <Hospital className="h-3 w-3" />, text: entityName ? entityName.split('(')[0].trim() : 'Select Entity' };
    } else if (selectedEntityType === 'store') {
      return { icon: <Store className="h-3 w-3" />, text: entityName ? entityName.split('(')[0].trim() : 'Select Entity' };
    }
    return { icon: <Building2 className="h-3 w-3" />, text: "Switch Context" };
  };

  const buttonContent = getButtonContent();

  console.log('🔍 PlatformEntitySwitcher: Current state', {
    privilegeLevel,
    location: location.pathname,
    isOrganizationContext,
    isPlatformContext,
    entitiesCount: entities.length
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2 h-8 px-3" disabled={loading}>
          {buttonContent.icon}
          <span className="hidden sm:inline text-xs">{buttonContent.text}</span>
          <ChevronDown className="h-3 w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="text-xs">Switch Context</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {/* Platform Dashboard Option - Only for platform admins (use basePrivilegeLevel to avoid context hiding) */}
        {basePrivilegeLevel === 'platform_admin' && (
          <>
            {console.log('🎯 PlatformEntitySwitcher: Rendering Platform Dashboard option for platform_admin')}
            <DropdownMenuItem
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('🚀 PlatformEntitySwitcher: Platform Dashboard clicked, navigating to /dashboard');
                navigate('/dashboard');
              }}
              className="flex items-center gap-3 py-2 cursor-pointer bg-primary/5 hover:bg-primary/10"
            >
              <Settings className="h-4 w-4 text-primary" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">
                  Platform Dashboard
                </div>
                <div className="text-xs text-muted-foreground">
                  Platform management
                </div>
              </div>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        
        {loading ? (
          <DropdownMenuItem disabled>
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
              Loading entities...
            </div>
          </DropdownMenuItem>
        ) : Object.keys(groupedEntities).length === 0 ? (
          <DropdownMenuItem disabled>
            <div className="text-center text-muted-foreground">
              No entities found
            </div>
          </DropdownMenuItem>
        ) : (
          Object.entries(groupedEntities).map(([entityType, entityList]) => (
            <div key={entityType}>
              <DropdownMenuLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {getEntityTypeLabel(entityType)}
              </DropdownMenuLabel>
              {entityList.map((entity) => (
                <DropdownMenuItem
                  key={entity.entity_id}
                  onClick={() => handleEntitySelect(entity)}
                  className="flex items-center gap-3 py-2 cursor-pointer"
                >
                  {getEntityIcon(entity.entity_type)}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {entity.entity_name}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {entity.entity_type === 'organization' ? 
                        entity.organization_platform_id || entity.entity_platform_id : 
                        entity.entity_platform_id}
                    </div>
                  </div>
                  {/* Show current selection indicator */}
                  {((isOrganizationContext && organizationId === entity.entity_id) ||
                    (selectedEntityId === entity.entity_id)) && (
                    <span className="ml-auto text-xs text-primary">●</span>
                  )}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
            </div>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UniversalEntitySwitcher;