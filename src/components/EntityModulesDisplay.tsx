import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Loader2, ChevronDown, ChevronRight, Package, Layers, RefreshCw,
  Hospital, Store, ShoppingCart, Users, Activity, Settings, 
  FileText, Calendar, DollarSign, BarChart3, Stethoscope, TestTube,
  Truck, ClipboardList, Building2, Heart
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

interface Module {
  id: string;
  module_name: string;
  module_display_name: string;
  module_description: string;
  module_base_price: number;
  is_active: boolean;
}

interface EntityModulesDisplayProps {
  entityId: string;
  entityType: 'hospital' | 'store' | 'estore' | 'channel_partner';
  className?: string;
}

// Module icon mapping
const moduleIcons: Record<string, any> = {
  // HMS Modules
  'outpatient': Stethoscope,
  'inpatient': Hospital,
  'emergency': Heart,
  'pharmacy': TestTube,
  'laboratory': TestTube,
  'radiology': Activity,
  'operation_theater': Settings,
  'facility': Building2,
  'human_resources': Users,
  'financial': DollarSign,
  'administration': Settings,
  'purchasing': ShoppingCart,
  
  // Store Modules
  'pos_store': Store,
  'inventory_store': Package,
  'staff_store': Users,
  'reports_store': BarChart3,
  
  // E-store Modules
  'sms_estore': ShoppingCart,
  'website_estore': Activity,
  'mobile_app_estore': Settings,
  'analytics_estore': BarChart3,
  
  // Channel Partner Modules
  'partner_management': Users,
  'commission_tracking': DollarSign,
  'sales_analytics': BarChart3,
  'territory_management': Building2,
  
  // Default
  'default': Package
};

// Module route mapping for navigation
const moduleRoutes: Record<string, string> = {
  // HMS Routes
  'outpatient': '/outpatient',
  'inpatient': '/inpatient',
  'emergency': '/emergency',
  'pharmacy': '/pharmacy',
  'laboratory': '/diagnostic',
  'radiology': '/diagnostic',
  'operation_theater': '/operation-theater',
  'facility': '/facility',
  'human_resources': '/hr-home',
  'financial': '/financial',
  'administration': '/hms-config-admin',
  'purchasing': '/purchasing',
  
  // Store Routes  
  'pos_store': '/retail',
  'inventory_store': '/retail-management',
  'staff_store': '/hr-home',
  'reports_store': '/reports-standalone',
  
  // E-store Routes
  'sms_estore': '/estore-management',
  'website_estore': '/estore-management',
  'mobile_app_estore': '/estore-management',
  'analytics_estore': '/analytics-standalone',
  
  // Channel Partner Routes
  'partner_management': '/channel-partners',
  'commission_tracking': '/financial',
  'sales_analytics': '/analytics-standalone',
  'territory_management': '/channel-partners'
};

export const EntityModulesDisplay: React.FC<EntityModulesDisplayProps> = ({ 
  entityId,
  entityType,
  className = '' 
}) => {
  const [modules, setModules] = useState<Module[]>([]);
  const [subscribedModules, setSubscribedModules] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const getTableInfo = () => {
    switch (entityType) {
      case 'hospital':
        return { schema: 'hospitals', table: 'hospitals_master_l02' };
      case 'store':
        return { schema: 'pstores', table: 'stores_master_l02' };
      case 'estore':
        return { schema: 'estores', table: 'estores_master_l02' };
      case 'channel_partner':
        return { schema: 'cp', table: 'cp_master_l02' };
      default:
        return { schema: 'public', table: 'entities' };
    }
  };

  const fetchEntityModules = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔍 Fetching modules for entity:', { entityId, entityType });

      // Use RPC call to fetch entity subscription modules
      const { data: entityData, error: entityError } = await supabase
        .rpc('get_entity_subscription_modules', {
          p_entity_id: entityId,
          p_entity_type: entityType
        });

      if (entityError) {
        console.error('❌ Entity RPC error:', entityError);
        setError('Failed to load entity modules');
        return;
      }

      console.log('✅ Entity data from RPC:', entityData);

      if (!entityData || !Array.isArray(entityData)) {
        console.log('📝 No subscription modules found for entity');
        setSubscribedModules([]);
        setModules([]);
        setError(null);
        return;
      }

      const moduleNames = entityData;
      console.log('📋 Subscribed module names:', moduleNames);
      setSubscribedModules(moduleNames);

      // Fetch all modules using RPC
      const { data: allModulesData, error: modulesError } = await supabase
        .rpc('get_modules_data');

      if (modulesError) {
        console.error('❌ Modules fetch error:', modulesError);
        setError('Failed to load module details');
        return;
      }

      console.log('📦 All modules data:', allModulesData);

      // Filter modules to only show subscribed ones
      const subscribedModulesData = allModulesData?.filter((module: Module) => 
        moduleNames.includes(module.module_name)
      ) || [];

      console.log('🎯 Filtered subscribed modules:', subscribedModulesData);
      setModules(subscribedModulesData);
      setError(null);

    } catch (err) {
      console.error('💥 Fetch entity modules error:', err);
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntityModules();
  }, [entityId, entityType]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getModuleIcon = (moduleName: string) => {
    const IconComponent = moduleIcons[moduleName] || moduleIcons['default'];
    return IconComponent;
  };

  const handleModuleClick = (moduleName: string) => {
    const route = moduleRoutes[moduleName];
    if (route) {
      navigate(route);
    } else {
      toast({
        title: "Module Access",
        description: `${moduleName} module page is not yet available.`,
        variant: "default",
      });
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading Entity Modules...
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-destructive">Error Loading Entity Modules</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={fetchEntityModules} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (modules.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Entity Modules
          </CardTitle>
          <CardDescription>
            No modules are currently subscribed for this entity
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const displayedModules = expanded ? modules : modules.slice(0, 3);

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Active Modules ({modules.length})
            </CardTitle>
            <CardDescription>
              Click on any module to access its features
            </CardDescription>
          </div>
          <Button onClick={fetchEntityModules} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedModules.map((module) => {
            const IconComponent = getModuleIcon(module.module_name);
            return (
              <Card 
                key={module.id} 
                className="hover:shadow-lg transition-all cursor-pointer hover:bg-accent/50"
                onClick={() => handleModuleClick(module.module_name)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-base font-semibold">
                        {module.module_display_name}
                      </CardTitle>
                      <Badge variant="secondary" className="text-xs">
                        Active
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground mb-2">
                    {module.module_description}
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      {formatCurrency(module.module_base_price)}/month
                    </Badge>
                    <Button variant="ghost" size="sm">
                      Access →
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {modules.length > 3 && (
          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-2"
            >
              {expanded ? (
                <>
                  <ChevronDown className="h-4 w-4" />
                  Show Less
                </>
              ) : (
                <>
                  <ChevronRight className="h-4 w-4" />
                  Show All {modules.length} Modules
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};