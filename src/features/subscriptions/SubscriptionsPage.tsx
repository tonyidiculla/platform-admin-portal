import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building2, Store, Globe, Settings } from 'lucide-react';
import PlatformSubscriptionsCRUD from '@/components/PlatformSubscriptionsCRUD';

const PlatformSubscriptions = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Platform Subscriptions</h1>
            <p className="text-muted-foreground mt-1">Manage subscriptions across all entity types</p>
          </div>
        </div>

        <Tabs defaultValue="hospital" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="hospital" className="flex items-center gap-2">
              <Building2 size={16} />
              Hospitals (HMS)
            </TabsTrigger>
            <TabsTrigger value="pstore" className="flex items-center gap-2">
              <Store size={16} />
              Physical Stores
            </TabsTrigger>
            <TabsTrigger value="estore" className="flex items-center gap-2">
              <Globe size={16} />
              E-Stores
            </TabsTrigger>
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <Settings size={16} />
              Overview
            </TabsTrigger>
          </TabsList>

          <TabsContent value="hospital" className="mt-6">
            <div className="space-y-6">
              <PlatformSubscriptionsCRUD entityType="hospital" />
            </div>
          </TabsContent>

          <TabsContent value="pstore" className="mt-6">
            <div className="space-y-6">
              <PlatformSubscriptionsCRUD entityType="pstore" />
            </div>
          </TabsContent>

          <TabsContent value="estore" className="mt-6">
            <div className="space-y-6">
              <PlatformSubscriptionsCRUD entityType="estore" />
            </div>
          </TabsContent>

          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Overview cards showing summary across all entity types */}
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border">
                <div className="flex items-center gap-3 mb-4">
                  <Building2 className="h-8 w-8 text-blue-600" />
                  <div>
                    <h3 className="font-semibold">Hospital Subscriptions</h3>
                    <p className="text-sm text-muted-foreground">HMS solutions</p>
                  </div>
                </div>
                <div className="text-2xl font-bold">-</div>
                <p className="text-sm text-muted-foreground">Active subscriptions</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border">
                <div className="flex items-center gap-3 mb-4">
                  <Store className="h-8 w-8 text-green-600" />
                  <div>
                    <h3 className="font-semibold">Physical Store Subscriptions</h3>
                    <p className="text-sm text-muted-foreground">POS & retail solutions</p>
                  </div>
                </div>
                <div className="text-2xl font-bold">-</div>
                <p className="text-sm text-muted-foreground">Active subscriptions</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border">
                <div className="flex items-center gap-3 mb-4">
                  <Globe className="h-8 w-8 text-purple-600" />
                  <div>
                    <h3 className="font-semibold">E-Store Subscriptions</h3>
                    <p className="text-sm text-muted-foreground">E-commerce solutions</p>
                  </div>
                </div>
                <div className="text-2xl font-bold">-</div>
                <p className="text-sm text-muted-foreground">Active subscriptions</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default PlatformSubscriptions;