import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { CurrencyConfig, DEFAULT_CURRENCY_CONFIG } from '@/lib/constants';
import { useOrganization } from './OrganizationContext';

interface EntityContextType {
  selectedEntityId: string | null;
  selectedEntityType: 'hospital' | 'store' | 'estore' | 'channel_partner' | null;
  entityName: string;
  currencyConfig: CurrencyConfig;
  setSelectedEntity: (entityId: string, entityType: 'hospital' | 'store' | 'estore' | 'channel_partner') => void;
}

const EntityContext = createContext<EntityContextType | undefined>(undefined);

export const useEntity = () => {
  const context = useContext(EntityContext);
  if (context === undefined) {
    throw new Error('useEntity must be used within an EntityProvider');
  }
  return context;
};

interface EntityProviderProps {
  children: ReactNode;
}

export const EntityProvider: React.FC<EntityProviderProps> = ({ children }) => {
  const { settings: orgSettings } = useOrganization();
  
  // Initialize state from localStorage if available
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('selectedEntityId') || null;
    }
    return null;
  });
  
  const [selectedEntityType, setSelectedEntityType] = useState<'hospital' | 'store' | 'estore' | 'channel_partner' | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('selectedEntityType');
      return (stored as 'hospital' | 'store' | 'estore' | 'channel_partner') || null;
    }
    return null;
  });
  
  const [entityName, setEntityName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('entityName') || '';
    }
    return '';
  });
  
  const [entityConfig, setEntityConfig] = useState<CurrencyConfig>(DEFAULT_CURRENCY_CONFIG);

  // Use entity-specific settings if available, fallback to organization settings
  const currencyConfig: CurrencyConfig = {
    currency: entityConfig.currency || orgSettings.currency,
    language: entityConfig.language || orgSettings.language
  };


  const fetchEntityDetails = async (entityId: string, entityType: 'hospital' | 'store' | 'estore' | 'channel_partner') => {
    try {
      const { data: entity, error } = await supabase.rpc('get_entity_details', {
        p_entity_id: entityId
      }).maybeSingle();

      if (error) {
        console.error(`Error fetching ${entityType} details:`, error);
        return;
      }

      if (entity) {
        const typedEntity = entity as any;
        console.log('🔍 ENTITY DETAILS FETCHED:', {
          entityId,
          entityType,
          entity: typedEntity,
          currentOrgSettings: orgSettings,
          willSetCurrency: typedEntity.currency || orgSettings.currency,
          timestamp: new Date().toISOString()
        });
        
        setEntityName(typedEntity.entity_name || typedEntity.name);
        setEntityConfig({
          currency: orgSettings.currency, // Always use organization currency
          language: orgSettings.language  // Always use organization language
        });
        
        // Persist entity name to localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('entityName', typedEntity.entity_name || typedEntity.name);
        }
        
      }
    } catch (error) {
      console.error(`Error fetching ${entityType} details:`, error);
      // Keep default values on error
    }
  };

  const setSelectedEntity = (entityId: string, entityType: 'hospital' | 'store' | 'estore' | 'channel_partner') => {
    setSelectedEntityId(entityId);
    setSelectedEntityType(entityType);
    
    // Persist to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('selectedEntityId', entityId);
      localStorage.setItem('selectedEntityType', entityType);
    }
    
    fetchEntityDetails(entityId, entityType);
  };

  // Refresh entity config when organization settings change
  useEffect(() => {
    if (selectedEntityId && selectedEntityType) {
      fetchEntityDetails(selectedEntityId, selectedEntityType);
    }
  }, [orgSettings.currency, orgSettings.language]);

  // Initialize entity details from localStorage on mount
  useEffect(() => {
    if (selectedEntityId && selectedEntityType) {
      fetchEntityDetails(selectedEntityId, selectedEntityType);
    }
  }, []);

  // Initialize with user's profile hospital if available (only if no entity is stored)
  useEffect(() => {
    let mounted = true;

    const initializeEntity = async () => {
      // Only auto-initialize if no entity is already selected from localStorage
      if (selectedEntityId && selectedEntityType) {
        console.log('EntityContext: Entity already selected from localStorage:', {
          selectedEntityId,
          selectedEntityType,
          entityName
        });
        return;
      }

      try {
        console.log('EntityContext: Starting initialization...');
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          console.log('EntityContext: No user found');
          return;
        }

        console.log('EntityContext: User found:', user.id);

        if (!mounted) return;

        // Use profile from AuthContext instead of fetching again
        console.log('EntityContext: Using profile from AuthContext');

        if (!mounted) return;

        // No automatic entity selection - remove all fallback logic
        console.log('EntityContext: No automatic entity selection - awaiting manual selection');
      } catch (error) {
        console.error('EntityContext: Error initializing entity:', error);
      }
    };

    initializeEntity();

    return () => {
      mounted = false;
    };
  }, [selectedEntityId, selectedEntityType]);

  return (
    <EntityContext.Provider
      value={{
        selectedEntityId,
        selectedEntityType,
        entityName,
        currencyConfig,
        setSelectedEntity,
      }}
    >
      {children}
    </EntityContext.Provider>
  );
};
