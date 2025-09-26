import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building2, Store, ShoppingCart, Handshake, Package, Calendar, CreditCard, Settings } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';

interface EntitySubscriptionData {
  entityId: string;
  entityName: string;
  entityType: string;
  modules: string[];
  subscriptionStatus: string;
  billingCycle: string;
  currency: string;
  trialEndDate?: string;
  nextBillingDate?: string;
  subscriptionStartDate?: string;
}

interface EntitySubscriptionManagerProps {
  organizationId: string;
}

const EntitySubscriptionManager: React.FC<EntitySubscriptionManagerProps> = ({ organizationId }) => {
  const [entities, setEntities] = useState<EntitySubscriptionData[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const getEntityIcon = (entityType: string) => {
    switch (entityType) {
      case 'hospital': return <Building2 className="h-4 w-4 text-blue-600" />;
      case 'store': return <Store className="h-4 w-4 text-green-600" />;
      case 'estore': return <ShoppingCart className="h-4 w-4 text-purple-600" />;
      case 'channel_partner': return <Handshake className="h-4 w-4 text-orange-600" />;
      default: return <Building2 className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      trial: { label: 'Trial', variant: 'secondary' as const, color: 'bg-blue-100 text-blue-800' },
      active: { label: 'Active', variant: 'default' as const, color: 'bg-green-100 text-green-800' },
      cancelled: { label: 'Cancelled', variant: 'destructive' as const, color: 'bg-red-100 text-red-800' },
      expired: { label: 'Expired', variant: 'outline' as const, color: 'bg-gray-100 text-gray-800' },
      inactive: { label: 'Inactive', variant: 'outline' as const, color: 'bg-gray-100 text-gray-800' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const loadEntitySubscriptions = async () => {
    try {
      setLoading(true);
      
      // Get all entities for this organization
      const { data: orgEntities, error: entitiesError } = await supabase
        .from('global.entity_master_l01')
        .select('entity_id, entity_name, entity_type')
        .eq('organization_id', organizationId)
        .eq('is_active', true);

      if (entitiesError) throw entitiesError;

      const entitySubscriptions: EntitySubscriptionData[] = [];

      // For each entity, get subscription details from appropriate l02 table
      for (const entity of orgEntities || []) {
        try {
          let tableName = '';
          let schemaName = '';

          switch (entity.entity_type) {
            case 'hospital':
              schemaName = 'hospitals';
              tableName = 'hospitals_master_l02';
              break;
            case 'store':
              schemaName = 'pstores';
              tableName = 'stores_master_l02';
              break;
            case 'estore':
              schemaName = 'estores';
              tableName = 'estores_master_l02';
              break;
            case 'channel_partner':
              schemaName = 'cp';
              tableName = 'cp_master_l02';
              break;
            default:
              continue;
          }

          const { data: subscriptionData, error: subError } = await supabase
            .from(`${schemaName}.${tableName}`)
            .select(`
              subscription_modules,
              subscription_status,
              billing_cycle,
              subscription_currency,
              trial_end_date,
              next_billing_date,
              subscription_start_date
            `)
            .eq('entity_id', entity.entity_id)
            .eq('is_active', true)
            .single();

          entitySubscriptions.push({
            entityId: entity.entity_id,
            entityName: entity.entity_name,
            entityType: entity.entity_type,
            modules: subscriptionData?.subscription_modules || [],
            subscriptionStatus: subscriptionData?.subscription_status || 'inactive',
            billingCycle: subscriptionData?.billing_cycle || 'monthly',
            currency: subscriptionData?.subscription_currency || 'INR',
            trialEndDate: subscriptionData?.trial_end_date,
            nextBillingDate: subscriptionData?.next_billing_date,
            subscriptionStartDate: subscriptionData?.subscription_start_date
          });
        } catch (error) {
          console.error(`Error loading subscription for ${entity.entity_name}:`, error);
          // Add entity with default values if subscription data not found
          entitySubscriptions.push({
            entityId: entity.entity_id,
            entityName: entity.entity_name,
            entityType: entity.entity_type,
            modules: [],
            subscriptionStatus: 'inactive',
            billingCycle: 'monthly',
            currency: 'INR'
          });
        }
      }

      setEntities(entitySubscriptions);
    } catch (error) {
      console.error('Error loading entity subscriptions:', error);
      toast({
        title: "Error",
        description: "Failed to load entity subscriptions",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (organizationId) {
      loadEntitySubscriptions();
    }
  }, [organizationId]);

  const renderEntityCard = (entity: EntitySubscriptionData) => (
    <Card key={entity.entityId} className="relative">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getEntityIcon(entity.entityType)}
            <div>
              <CardTitle className="text-lg">{entity.entityName}</CardTitle>
              <CardDescription className="capitalize">
                {entity.entityType.replace('_', ' ')}
              </CardDescription>
            </div>
          </div>
          {getStatusBadge(entity.subscriptionStatus)}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Subscription Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="text-sm font-medium">Billing</div>
              <div className="text-sm text-muted-foreground capitalize">
                {entity.billingCycle} • {entity.currency}
              </div>
            </div>
          </div>

          {entity.trialEndDate && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium">Trial Ends</div>
                <div className="text-sm text-muted-foreground">
                  {new Date(entity.trialEndDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          )}

          {entity.nextBillingDate && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium">Next Billing</div>
                <div className="text-sm text-muted-foreground">
                  {new Date(entity.nextBillingDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modules */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Subscribed Modules ({entity.modules.length})</span>
          </div>
          
          {entity.modules.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {entity.modules.map((module, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {module.replace(/_/g, ' ')}
                </Badge>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">
              No modules selected
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t">
          <Button variant="outline" size="sm">
            <Settings className="h-3 w-3 mr-1" />
            Manage Modules
          </Button>
          {entity.subscriptionStatus === 'trial' && (
            <Button size="sm">
              Activate Subscription
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const groupEntitiesByType = () => {
    const grouped = entities.reduce((acc, entity) => {
      if (!acc[entity.entityType]) {
        acc[entity.entityType] = [];
      }
      acc[entity.entityType].push(entity);
      return acc;
    }, {} as Record<string, EntitySubscriptionData[]>);

    return grouped;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Loading subscriptions...</span>
      </div>
    );
  }

  const groupedEntities = groupEntitiesByType();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Entity Subscriptions</h3>
          <p className="text-sm text-muted-foreground">
            Manage module subscriptions for all entities in your organization
          </p>
        </div>
        <Button variant="outline" onClick={loadEntitySubscriptions}>
          Refresh
        </Button>
      </div>

      {entities.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              No Entities Found
            </h3>
            <p className="text-sm text-muted-foreground">
              Create your first entity to start managing subscriptions
            </p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="all" className="w-full">
          <TabsList>
            <TabsTrigger value="all">All Entities ({entities.length})</TabsTrigger>
            {Object.entries(groupedEntities).map(([type, typeEntities]) => (
              <TabsTrigger key={type} value={type} className="capitalize">
                {type.replace('_', ' ')} ({typeEntities.length})
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {entities.map(renderEntityCard)}
            </div>
          </TabsContent>

          {Object.entries(groupedEntities).map(([type, typeEntities]) => (
            <TabsContent key={type} value={type} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {typeEntities.map(renderEntityCard)}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
};

export default EntitySubscriptionManager;