/**
 * Modules CRUD Management Component
 * 
 * This component provides comprehensive CRUD operations for managing modules.
 * It uses Supabase for backend operations and provides functionality for creating,
 * viewing, editing, and deleting modules, along with displaying statistics and enabling search.
 */

import React, { useState, useEffect } from 'react';
import CRUDManagement from '@/components/layouts/CRUDManagement';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { FormField } from '@/components/layouts/UnifiedForm';

// Interface for module data structure
interface Module {
  id: string;
  module_name: string;
  module_display_name: string;
  module_description: string;
  base_price: number;
  pricing_model: string;
  solution_type: string;
  is_active: boolean;
  is_core_module: boolean;
  sort_order: number;
  entity_types: string[];
  created_at: string;
  updated_at: string;
}

const ModulesCRUD: React.FC = () => {
  const [data, setData] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch modules data from Supabase
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Use the RPC function to get modules data
      const { data: modulesData, error } = await supabase.rpc('get_modules_data');
      
      if (error) {
        console.error('Error fetching modules:', error);
        toast({
          title: "Error",
          description: "Failed to load modules data",
          variant: "destructive",
        });
        return;
      }

      if (modulesData) {
        // Transform the data to match our interface
        const transformedData = modulesData.map((item: any) => ({
          id: item.id,
          module_name: item.module_name,
          module_display_name: item.module_display_name,
          module_description: item.module_description,
          base_price: item.base_price || 0,
          pricing_model: item.pricing_model || 'subscription',
          solution_type: item.solution_type || '',
          is_active: item.is_active !== false,
          is_core_module: item.is_core_module || false,
          sort_order: item.sort_order || 0,
          entity_types: item.entity_types || [],
          created_at: item.created_at,
          updated_at: item.updated_at
        }));
        
        setData(transformedData);
        console.log('✅ Modules data loaded:', transformedData.length, 'modules');
      }
    } catch (error) {
      console.error('Error in fetchData:', error);
      toast({
        title: "Error",
        description: "Failed to load modules data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // CRUD operation handlers
  const handleCreate = async (formData: any) => {
    try {
      // Insert into the appropriate modules table
      const { data: newModule, error } = await supabase
        .from('global.modules_master_l01')
        .insert({
          module_name: formData.module_name,
          module_display_name: formData.module_display_name,
          module_description: formData.module_description,
          base_price: parseFloat(formData.base_price) || 0,
          pricing_model: formData.pricing_model || 'subscription',
          solution_type: formData.solution_type,
          is_active: formData.is_active !== false,
          is_core_module: formData.is_core_module || false,
          sort_order: parseInt(formData.sort_order) || 0,
          entity_types: formData.entity_types || []
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Module created successfully",
      });

      fetchData();
    } catch (error) {
      console.error('Create error:', error);
      toast({
        title: "Error",
        description: "Failed to create module",
        variant: "destructive",
      });
    }
  };

  const handleUpdate = async (id: string, formData: any) => {
    try {
      const { error } = await supabase
        .from('global.modules_master_l01')
        .update({
          module_name: formData.module_name,
          module_display_name: formData.module_display_name,
          module_description: formData.module_description,
          base_price: parseFloat(formData.base_price) || 0,
          pricing_model: formData.pricing_model || 'subscription',
          solution_type: formData.solution_type,
          is_active: formData.is_active !== false,
          is_core_module: formData.is_core_module || false,
          sort_order: parseInt(formData.sort_order) || 0,
          entity_types: formData.entity_types || [],
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Module updated successfully",
      });

      fetchData();
    } catch (error) {
      console.error('Update error:', error);
      toast({
        title: "Error",
        description: "Failed to update module",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('global.modules_master_l01')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Module deleted successfully",
      });

      fetchData();
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Error",
        description: "Failed to delete module",
        variant: "destructive",
      });
    }
  };

  // Form field configuration for module creation/editing - convert to UnifiedForm format
  const formFields: FormField[] = [
    {
      key: 'module_name',
      type: 'text',
      label: 'Module Name',
      required: true,
      placeholder: 'e.g., outpatient, inpatient, pharmacy'
    },
    {
      key: 'module_display_name',
      type: 'text',
      label: 'Display Name',
      required: true,
      placeholder: 'e.g., Outpatient Management'
    },
    {
      key: 'module_description',
      type: 'textarea',
      label: 'Description',
      required: true,
      placeholder: 'Describe the module functionality...'
    },
    {
      key: 'base_price',
      type: 'number',
      label: 'Base Price',
      required: true,
      placeholder: '0'
    },
    {
      key: 'pricing_model',
      type: 'select',
      label: 'Pricing Model',
      required: true,
      options: [
        { value: 'subscription', label: 'Subscription' },
        { value: 'one_time', label: 'One Time' },
        { value: 'usage_based', label: 'Usage Based' }
      ]
    },
    {
      key: 'solution_type',
      type: 'text',
      label: 'Solution Type',
      required: true,
      placeholder: 'hospital,store,app,device'
    },
    {
      key: 'entity_types',
      type: 'text',
      label: 'Entity Types',
      placeholder: 'hospital,store (comma separated)'
    },
    {
      key: 'sort_order',
      type: 'number',
      label: 'Sort Order',
      placeholder: '0'
    },
    {
      key: 'is_core_module',
      type: 'checkbox',
      label: 'Core Module'
    },
    {
      key: 'is_active',
      type: 'checkbox',
      label: 'Active',
      defaultValue: true
    }
  ];

  // Column configuration for data display
  const columns = [
    {
      key: 'module_name',
      header: 'Module Name',
      sortable: true
    },
    {
      key: 'module_display_name',
      header: 'Display Name',
      sortable: true
    },
    {
      key: 'module_description',
      header: 'Description',
      render: (value: string) => (
        <div className="max-w-xs truncate" title={value}>
          {value}
        </div>
      )
    },
    {
      key: 'base_price',
      header: 'Base Price',
      sortable: true,
      render: (value: number) => (
        <span className="font-mono">
          ₹{value?.toLocaleString() || '0'}
        </span>
      )
    },
    {
      key: 'pricing_model',
      header: 'Pricing Model',
      sortable: true
    },
    {
      key: 'solution_type',
      header: 'Solution Type',
      render: (value: string) => (
        <div className="flex flex-wrap gap-1">
          {value?.split(',').map((type, index) => (
            <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
              {type.trim()}
            </span>
          ))}
        </div>
      )
    },
    {
      key: 'is_core_module',
      header: 'Core',
      sortable: true,
      render: (value: boolean) => (
        <span className={`px-2 py-1 text-xs rounded ${
          value ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {value ? 'Core' : 'Optional'}
        </span>
      )
    },
    {
      key: 'is_active',
      header: 'Status',
      sortable: true,
      render: (value: boolean) => (
        <span className={`px-2 py-1 text-xs rounded ${
          value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {value ? 'Active' : 'Inactive'}
        </span>
      )
    }
  ];

  // Statistics for dashboard metrics
  const statistics = [
    {
      label: 'Total Modules',
      value: data.length,
      description: 'All modules in system'
    },
    {
      label: 'Active Modules',
      value: data.filter(item => item.is_active).length,
      description: 'Currently active modules'
    },
    {
      label: 'Core Modules',
      value: data.filter(item => item.is_core_module).length,
      description: 'Core system modules'
    },
    {
      label: 'Hospital Modules',
      value: data.filter(item => item.solution_type?.includes('hospital')).length,
      description: 'Hospital-specific modules'
    },
    {
      label: 'Store Modules',
      value: data.filter(item => item.solution_type?.includes('store')).length,
      description: 'Store-specific modules'
    },
    {
      label: 'Device Modules',
      value: data.filter(item => item.solution_type?.includes('device')).length,
      description: 'Device-specific modules'
    }
  ];

  return (
    <CRUDManagement
      entityName="Module"
      entityNamePlural="Modules"
      data={data}
      columns={columns}
      onCreateSubmit={handleCreate}
      onEditSubmit={handleUpdate}
      onDelete={(item: Module) => handleDelete(item.id)}
      createFormFields={formFields}
      editFormFields={formFields}
      loading={loading}
      stats={statistics}
      searchEnabled={true}
      searchPlaceholder="Search modules..."
      showStats={true}
      variant="dashboard"
    />
  );
};

export default ModulesCRUD;