import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { CurrencyConfig, DEFAULT_CURRENCY_CONFIG } from '@/lib/constants';
import { useAuth } from './AuthContext';
import { usePlatformData } from '@/shared/hooks/usePlatformData';

interface OrganizationSettings extends CurrencyConfig {
  organizationId: string | null;
  organizationDisplayId: string | null;
  organizationName: string;
  country: string;
  timezone: string;
}

interface OrganizationContextType {
  settings: OrganizationSettings;
  loading: boolean;
  updateSettings: (newSettings: Partial<CurrencyConfig>) => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const DEFAULT_ORGANIZATION_SETTINGS: OrganizationSettings = {
  ...DEFAULT_CURRENCY_CONFIG,
  organizationId: null,
  organizationDisplayId: null,
  organizationName: '',
  country: 'United States',
  timezone: 'UTC'
};

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

export const useOrganization = () => {
  const context = useContext(OrganizationContext);
  if (context === undefined) {
    throw new Error('useOrganization must be used within an OrganizationProvider');
  }
  return context;
};

interface OrganizationProviderProps {
  children: ReactNode;
}

export const OrganizationProvider: React.FC<OrganizationProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<OrganizationSettings>(DEFAULT_ORGANIZATION_SETTINGS);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();
  const platformData = usePlatformData();
  const lastFetchedOrgId = useRef<string | null>(null);
  const isInitialized = useRef(false);

  const fetchOrganizationSettings = useCallback(async (organizationId: string) => {
    // Prevent redundant fetches
    if (lastFetchedOrgId.current === organizationId) {
      setLoading(false);
      return;
    }

    try {
      console.log('OrganizationContext: Fetching organization settings for ID:', organizationId);
      
      // Get organization data using RPC function
      const { data: organizations, error } = await supabase
        .rpc('get_organizations_entities');
        
      let organization = null;
      if (organizations && organizations.length > 0) {
        // Find the organization entity (not hospital or other types)
        organization = organizations.find(org => org.entity_type === 'organization') || organizations[0];
      }

      if (error) {
        console.error('OrganizationContext: Error fetching organization:', error);
        return;
      }

      if (organization) {
        console.log('OrganizationContext: Received organization data:', organization);
        lastFetchedOrgId.current = organizationId;
        
        const orgCurrency = organization.currency || 'USD';
        const orgLanguage = organization.language || 'en';
        
        
        setSettings({
          organizationId: organization.id,
          organizationDisplayId: organization.entity_platform_id,
          organizationName: organization.display_name || organization.entity_name || 'Unknown Organization',
          currency: orgCurrency,
          language: orgLanguage,
          country: organization.country || 'United States',
          timezone: 'UTC'
        });
      }
    } catch (error) {
      console.error('OrganizationContext: Error fetching organization settings:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshSettings = async () => {
    if (settings.organizationId) {
      setLoading(true);
      lastFetchedOrgId.current = null; // Reset to allow refetch
      await fetchOrganizationSettings(settings.organizationId);
    }
  };

  const updateSettings = async (newSettings: Partial<CurrencyConfig>) => {
    if (!settings.organizationId) {
      throw new Error('No organization selected');
    }

    try {
      // Note: Organization update not implemented yet - table schema doesn't support currency/language
      console.log('OrganizationContext: Settings update temporarily disabled');
      
      /* TODO: Implement when proper organization settings table is available
      const { error } = await supabase
        .rpc('get_organization_entities', { p_organization_id: organizationId })
        .update({
          // currency: newSettings.currency, // Column doesn't exist
          // language: newSettings.language  // Column doesn't exist
        })
        .eq('entity_id', settings.organizationId)
        .eq('entity_type', 'organization');

      if (error) throw error;
      */

      // Update local state
      setSettings(prev => ({
        ...prev,
        ...newSettings
      }));

      console.log('OrganizationContext: Settings updated successfully');
    } catch (error) {
      console.error('OrganizationContext: Error updating settings:', error);
      throw error;
    }
  };

  // Initialize organization settings (run only once)
  useEffect(() => {
    // Only initialize once and only when platform data is ready
    if (isInitialized.current || platformData.loading) {
      return;
    }

    const initializeSettings = async () => {
      console.log('🔥 OrganizationContext: ONE-TIME initialization');
      
      if (platformData.isPlatformAdmin && platformData.selectedOrganizationId) {
        await fetchOrganizationSettings(platformData.selectedOrganizationId);
      } else {
        console.log('🔥 OrganizationContext: No organization to initialize');
        setSettings(DEFAULT_ORGANIZATION_SETTINGS);
        setLoading(false);
      }
      
      isInitialized.current = true;
    };

    initializeSettings();
  }, [platformData.loading]); // Only depend on loading state

  // Handle organization selection changes (separate effect)
  useEffect(() => {
    if (!isInitialized.current || platformData.loading) {
      return;
    }

    if (platformData.isPlatformAdmin && platformData.selectedOrganizationId) {
      // Only fetch if it's a different organization
      if (platformData.selectedOrganizationId !== lastFetchedOrgId.current) {
        console.log('🔥 OrganizationContext: Organization changed, fetching new data');
        fetchOrganizationSettings(platformData.selectedOrganizationId);
      }
    } else {
      console.log('🔥 OrganizationContext: No organization selected, using defaults');
      setSettings(DEFAULT_ORGANIZATION_SETTINGS);
      setLoading(false);
      lastFetchedOrgId.current = null;
    }
  }, [platformData.selectedOrganizationId, platformData.isPlatformAdmin, fetchOrganizationSettings]);

  return (
    <OrganizationContext.Provider
      value={{
        settings,
        loading,
        updateSettings,
        refreshSettings,
      }}
    >
      {children}
    </OrganizationContext.Provider>
  );
};