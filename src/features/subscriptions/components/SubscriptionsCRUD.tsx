import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';
import { CRUDManagement } from '@/components/layouts';
import { FormField } from '@/components/layouts/UnifiedForm';
import { useAsyncOperation } from '@/hooks/useAsyncOperation';
import { Building2, Store, Globe, Calendar, CreditCard } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface EntitySubscription {
  id: string;
  entity_id: string;
  entity_type: 'hospital' | 'pstore' | 'estore';
  entity_name: string;
  subscription_status: 'trial' | 'active' | 'cancelled' | 'expired';
  billing_cycle: 'monthly' | 'annual';
  current_period_start: string;
  current_period_end: string;
  trial_end: string | null;
  amount: number;
  currency: string;
  modules: string[];
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

interface PlatformSubscriptionsCRUDProps {
  entityType: 'hospital' | 'pstore' | 'estore';
}

const PlatformSubscriptionsCRUD: React.FC<PlatformSubscriptionsCRUDProps> = ({ entityType }) => {
  const [data, setData] = useState<EntitySubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { execute } = useAsyncOperation();

  const getEntityTypeConfig = (type: string) => {
    switch (type) {
      case 'hospital':
        return {
          label: 'Hospital',
          icon: <Building2 className="h-4 w-4" />,
          color: 'text-blue-600',
          bgColor: 'bg-blue-100'
        };
      case 'pstore':
        return {
          label: 'Physical Store',
          icon: <Store className="h-4 w-4" />,
          color: 'text-green-600',
          bgColor: 'bg-green-100'
        };
      case 'estore':
        return {
          label: 'E-Store',
          icon: <Globe className="h-4 w-4" />,
          color: 'text-purple-600',
          bgColor: 'bg-purple-100'
        };
      default:
        return {
          label: type,
          icon: <Building2 className="h-4 w-4" />,
          color: 'text-gray-600',
          bgColor: 'bg-gray-100'
        };
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log(`🔄 Fetching ${entityType} subscriptions...`);
      
      let subscriptionData;
      let error;

      // Query subscriptions based on entity type
      if (entityType === 'hospital') {
        const { data, error: fetchError } = await supabase
          .rpc('get_hospital_subscriptions');
        subscriptionData = data;
        error = fetchError;
      } else if (entityType === 'pstore') {
        const { data, error: fetchError } = await supabase
          .rpc('get_pstore_subscriptions');
        subscriptionData = data;
        error = fetchError;
      } else if (entityType === 'estore') {
        const { data, error: fetchError } = await supabase
          .rpc('get_estore_subscriptions');
        subscriptionData = data;
        error = fetchError;
      }

      if (error) {
        console.error(`❌ ${entityType} subscription fetch error:`, error);
        throw error;
      }

      // Transform the data to match our interface
      const transformedData: EntitySubscription[] = subscriptionData?.map((sub: any) => ({
        id: sub.id,
        entity_id: sub.entity_id,
        entity_type: sub.entity?.entity_type || entityType,
        entity_name: sub.entity?.name || 'Unknown Entity',
        subscription_status: sub.subscription_status || 'trial',
        billing_cycle: sub.billing_cycle || 'monthly',
        current_period_start: sub.subscription_start_date,
        current_period_end: sub.next_billing_date,
        trial_end: sub.trial_end_date,
        amount: sub.total_amount || 0,
        currency: sub.subscription_currency || 'INR',
        modules: sub.subscription_modules || [],
        created_at: sub.created_at,
        updated_at: sub.updated_at,
        is_active: sub.is_active
      })) || [];

      console.log(`✅ ${entityType} subscriptions loaded:`, transformedData.length);
      setData(transformedData);
    } catch (error) {
      console.error(`Error fetching ${entityType} subscriptions:`, error);
      toast({
        title: "Error",
        description: `Failed to fetch ${entityType} subscriptions`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [entityType]);

  const handleCreateSubmit = async (formData: any) => {
    const { data: result, error } = await supabase
      .from('entity_subscriptions')
      .insert({
        entity_id: formData.entity_id,
        entity_type: entityType,
        subscription_status: formData.subscription_status || 'trial',
        billing_cycle: formData.billing_cycle || 'monthly',
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + (formData.billing_cycle === 'annual' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString(),
        trial_end: formData.trial_end || null,
        currency: formData.currency || 'INR',
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;
    await fetchData();
  };

  const handleEditSubmit = async (id: string, formData: any) => {
    const { error } = await supabase
      .from('entity_subscriptions')
      .update({
        subscription_status: formData.subscription_status,
        billing_cycle: formData.billing_cycle,
        currency: formData.currency,
        trial_end: formData.trial_end || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) throw error;
    await fetchData();
  };

  const handleDelete = (item: EntitySubscription) => {
    execute(async () => {
      const { error } = await supabase
        .from('entity_subscriptions')
        .update({ is_active: false })
        .eq('id', item.id);

      if (error) throw error;
      await fetchData();
    }, { successMessage: `${getEntityTypeConfig(entityType).label} subscription deleted successfully` });
  };

  const formFields: FormField[] = [
    {
      key: 'entity_id',
      label: `Select ${getEntityTypeConfig(entityType).label}`,
      type: 'select',
      required: true,
      options: [], // This would be populated with actual entities
      placeholder: `Choose a ${getEntityTypeConfig(entityType).label.toLowerCase()}`
    },
    {
      key: 'subscription_status',
      label: 'Subscription Status',
      type: 'select',
      required: true,
      options: [
        { value: 'trial', label: 'Trial' },
        { value: 'active', label: 'Active' },
        { value: 'cancelled', label: 'Cancelled' },
        { value: 'expired', label: 'Expired' }
      ]
    },
    {
      key: 'billing_cycle',
      label: 'Billing Cycle',
      type: 'select',
      required: true,
      options: [
        { value: 'monthly', label: 'Monthly' },
        { value: 'annual', label: 'Annual' }
      ]
    },
    {
      key: 'currency',
      label: 'Currency',
      type: 'select',
      required: true,
      options: [
        { value: 'INR', label: 'INR (₹)' },
        { value: 'USD', label: 'USD ($)' },
        { value: 'EUR', label: 'EUR (€)' },
        { value: 'AED', label: 'AED (د.إ)' },
        { value: 'LKR', label: 'LKR (₨)' }
      ]
    },
    {
      key: 'trial_end',
      label: 'Trial End Date',
      type: 'text',
      placeholder: 'Optional: Set trial end date (YYYY-MM-DD)'
    }
  ];

  const columns = [
    {
      key: 'entity_name' as keyof EntitySubscription,
      header: `${getEntityTypeConfig(entityType).label} Name`,
      sortable: true,
      render: (value: string, item: EntitySubscription) => (
        <div className="flex items-center gap-2">
          {getEntityTypeConfig(item.entity_type).icon}
          <span className="font-medium">{value}</span>
        </div>
      )
    },
    {
      key: 'subscription_status' as keyof EntitySubscription,
      header: 'Status',
      sortable: true,
      render: (value: string) => {
        const statusColors = {
          trial: 'bg-blue-100 text-blue-800',
          active: 'bg-green-100 text-green-800',
          cancelled: 'bg-red-100 text-red-800',
          expired: 'bg-gray-100 text-gray-800'
        };
        return (
          <Badge className={statusColors[value as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'}>
            {value}
          </Badge>
        );
      }
    },
    {
      key: 'billing_cycle' as keyof EntitySubscription,
      header: 'Billing',
      sortable: true,
      render: (value: string) => (
        <div className="flex items-center gap-1">
          <CreditCard className="h-4 w-4 text-muted-foreground" />
          <span className="capitalize">{value}</span>
        </div>
      )
    },
    {
      key: 'amount' as keyof EntitySubscription,
      header: 'Amount',
      sortable: true,
      render: (value: number, item: EntitySubscription) => (
        <span className="font-mono">
          {new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: item.currency,
            minimumFractionDigits: 0
          }).format(value)}
        </span>
      )
    },
    {
      key: 'current_period_end' as keyof EntitySubscription,
      header: 'Next Billing',
      sortable: true,
      render: (value: string) => (
        <div className="flex items-center gap-1">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span>{new Date(value).toLocaleDateString()}</span>
        </div>
      )
    },
    {
      key: 'modules' as keyof EntitySubscription,
      header: 'Modules',
      sortable: false,
      render: (value: string[]) => (
        <div className="flex flex-wrap gap-1">
          {value.slice(0, 3).map((module, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {module}
            </Badge>
          ))}
          {value.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{value.length - 3} more
            </Badge>
          )}
        </div>
      )
    }
  ];

  const statistics = [
    {
      label: `Total ${getEntityTypeConfig(entityType).label} Subscriptions`,
      value: data.length.toString(),
      description: `All ${getEntityTypeConfig(entityType).label.toLowerCase()} subscriptions`
    },
    {
      label: 'Active Subscriptions',
      value: data.filter(item => item.subscription_status === 'active').length.toString(),
      description: 'Currently active subscriptions'
    },
    {
      label: 'Trial Subscriptions',
      value: data.filter(item => item.subscription_status === 'trial').length.toString(),
      description: 'Users in trial period'
    },
    {
      label: 'Total Revenue',
      value: `₹${data.filter(item => item.subscription_status === 'active').reduce((sum, item) => sum + item.amount, 0).toLocaleString('en-IN')}`,
      description: 'Monthly recurring revenue'
    }
  ];

  const config = getEntityTypeConfig(entityType);

  return (
    <CRUDManagement
      entityName="Subscription"
      entityNamePlural="Subscriptions"
      description={`Manage ${config.label} subscription plans and billing`}
      data={data}
      columns={columns}
      stats={statistics}
      onRefresh={fetchData}
      loading={loading}
      
      // Form Configuration
      createFormFields={formFields}
      editFormFields={formFields}
      
      // CRUD Operations
      onCreateSubmit={handleCreateSubmit}
      onEditSubmit={handleEditSubmit}
      onDelete={handleDelete}
      
      // Search & Filter
      searchEnabled={true}
      searchPlaceholder={`Search ${config.label.toLowerCase()} subscriptions...`}
    />
  );
};

export default PlatformSubscriptionsCRUD;