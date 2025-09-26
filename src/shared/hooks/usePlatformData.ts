import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';
import { useAuth } from '@/shared/contexts/AuthContext';

export interface Organization {
  id: string;
  name: string;
  currency?: string;
  language?: string;
  country?: string;
}

import { Entity } from '@/types/entity';

export type { Entity };

interface PlatformDataState {
  organizations: Organization[];
  entities: Entity[];
  selectedOrganizationId: string | null;
  selectedEntityId: string | null;
  selectedEntityType: 'hospital' | 'store' | 'estore' | 'physical_store' | 'organization' | 'channel_partner' | 'platform_management' | null;
  loading: boolean;
  isPlatformAdmin: boolean;
}

const DEFAULT_ORG_ID = 'f0a5591e-00bf-4c56-8e7b-43b83cae43f3';

/**
 * Simplified hook for managing platform-level data loading
 * Focuses on reliability and simplicity over complex optimizations
 */
export const usePlatformData = () => {
  const { toast } = useToast();
  const { privilegeLevel } = useAuth();
  
  const [state, setState] = useState<PlatformDataState>({
    organizations: [],
    entities: [],
    selectedOrganizationId: null,
    selectedEntityId: null,
    selectedEntityType: null,
    loading: false,
    isPlatformAdmin: false
  });


  // Simple fetch organizations without complex caching
  const fetchOrganizations = useCallback(async (): Promise<Organization[]> => {
    try {
      const { data, error } = await supabase.rpc('crud_entity_master_l01_function', {
        operation: 'READ',
        filter_entity_type: 'organization'
      });

      if (error) throw error;

      // The CRUD function returns a JSONB response with a 'data' field containing the array
      const entities = data?.data || [];
      
      return entities.map(org => ({
        id: org.entity_id,
        name: org.entity_name,
        currency: 'USD',
        language: 'en',
        country: org.country || 'US'
      }));
    } catch (error) {
      console.error('Error fetching organizations:', error);
      toast({
        title: "Error",
        description: "Failed to load organizations",
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  // Simple fetch entities for a specific organization
  const fetchEntitiesForOrganization = useCallback(async (organizationId: string): Promise<Entity[]> => {
    try {
      const { data, error } = await supabase.rpc('crud_entity_master_l01_function', {
        operation: 'READ',
        filter_organization_id: organizationId
      });

      if (error) throw error;

      // The CRUD function returns a JSONB response with a 'data' field containing the array
      const allEntities = data?.data || [];
      
      // Filter for entities in this organization (excluding organizations themselves)
      const entities = allEntities.filter(entity => 
        entity.entity_type !== 'organization' &&
        entity.is_active
      );

      return entities.map(e => {
        // Map database entity types to interface types
        let mappedType: 'hospital' | 'store' | 'organization' | 'channel_partner' | 'platform_management' = 'hospital';
        switch (e.entity_type.toLowerCase()) {
          case 'hospital':
            mappedType = 'hospital';
            break;
          case 'store':
          case 'estore':
          case 'physical store':
            mappedType = 'store';
            break;
          case 'channel partner':
          case 'channel_partner':
            mappedType = 'channel_partner';
            break;
          case 'platform management':
          case 'platform_management':
          case 'system management':
          case 'system_management':
            mappedType = 'platform_management';
            break;
          default:
            mappedType = 'hospital';
        }
        
        return { 
          id: e.entity_id,
          name: e.entity_name,
          type: mappedType,
          is_active: e.is_active
        };
      });
    } catch (error) {
      console.error('Error fetching entities:', error);
      toast({
        title: "Error",
        description: "Failed to load entities",
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  // Simple data initialization without complex guards and timeouts
  const initializeData = useCallback(async () => {
    try {
      console.log('🚀 usePlatformData: Starting initialization with privilegeLevel:', privilegeLevel);
      setState(prev => ({ ...prev, loading: true }));
      
      const isPlatformAdmin = privilegeLevel === 'platform_admin';
      console.log('🔑 usePlatformData: isPlatformAdmin set to:', isPlatformAdmin);
      setState(prev => ({ ...prev, isPlatformAdmin }));
      
      if (isPlatformAdmin) {
        console.log('📊 usePlatformData: Fetching organizations for platform admin...');
        const organizations = await fetchOrganizations();
        console.log('✅ usePlatformData: Fetched organizations:', organizations.length, organizations);
        setState(prev => ({ ...prev, organizations }));
      } else {
        console.log('👤 usePlatformData: Not platform admin, skipping organization fetch');
      }
      
      setState(prev => ({ ...prev, loading: false }));
      console.log('🏁 usePlatformData: Initialization completed');
    } catch (error) {
      console.error('❌ usePlatformData: Error initializing platform data:', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [privilegeLevel, fetchOrganizations]);

  // Simple organization selection
  const selectOrganization = useCallback(async (organizationId: string) => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      
      const entities = await fetchEntitiesForOrganization(organizationId);
      
      setState(prev => ({
        ...prev,
        selectedOrganizationId: organizationId,
        entities,
        selectedEntityId: null,
        selectedEntityType: null,
        loading: false
      }));
      
      sessionStorage.setItem('selectedOrganizationId', organizationId);
    } catch (error) {
      console.error('Error selecting organization:', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [fetchEntitiesForOrganization]);

  // Select entity
  const selectEntity = useCallback((entityId: string, entityType: 'hospital' | 'store' | 'estore' | 'physical_store' | 'organization' | 'channel_partner' | 'platform_management') => {
    setState(prev => ({
      ...prev,
      selectedEntityId: entityId,
      selectedEntityType: entityType,
    }));
  }, []);

  // Initialize data when auth loads
  useEffect(() => {
    if (privilegeLevel !== null) {
      initializeData();
    } else {
      setState({
        organizations: [],
        entities: [],
        selectedOrganizationId: null,
        selectedEntityId: null,
        selectedEntityType: null,
        loading: false,
        isPlatformAdmin: false
      });
    }
  }, [privilegeLevel, initializeData]);

  // Restore organization selection from sessionStorage
  useEffect(() => {
    if (state.isPlatformAdmin && !state.loading && state.organizations.length > 0 && !state.selectedOrganizationId) {
      const savedOrgId = sessionStorage.getItem('selectedOrganizationId');
      if (savedOrgId && state.organizations.some(org => org.id === savedOrgId)) {
        selectOrganization(savedOrgId);
      }
    }
  }, [state.isPlatformAdmin, state.loading, state.organizations.length, state.selectedOrganizationId, selectOrganization]);

  // Memoized computed values for performance
  const selectedOrganization = useMemo(() => 
    state.organizations.find(org => org.id === state.selectedOrganizationId) || null
  , [state.organizations, state.selectedOrganizationId]);

  const selectedEntity = useMemo(() => 
    state.entities.find(entity => entity.id === state.selectedEntityId) || null
  , [state.entities, state.selectedEntityId]);

  const hospitals = useMemo(() => 
    state.entities.filter(entity => entity.type === 'hospital')
  , [state.entities]);

  const stores = useMemo(() => 
    state.entities.filter(entity => entity.type === 'store')
  , [state.entities]);


  return {
    // State
    ...state,
    
    // Computed values
    selectedOrganization,
    selectedEntity,
    hospitals,
    stores,
    
    // Actions
    selectOrganization,
    selectEntity,
    
    // Utilities
    refreshData: initializeData
  };
};
