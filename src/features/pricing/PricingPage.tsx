import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building2, Store, Globe, Smartphone, Monitor, Settings, Save, Ticket } from 'lucide-react';
import HospitalModulesCRUD from '@/components/HospitalModulesCRUD';
import PhysicalStoreModulesCRUD from '@/components/PhysicalStoreModulesCRUD';
import EstoresModulesCRUD from '@/components/EstoresModulesCRUD';
import AppModulesCRUD from '@/components/AppModulesCRUD';
import DeviceModulesCRUD from '@/components/DeviceModulesCRUD';

import { useCurrencyAdjustments } from '@/shared/hooks/useCurrencyAdjustments';
import { useModulesData } from '@/shared/hooks/useModulesData';
// Dynamic currency formatting using global configuration
const formatCurrency = (amount: number, currencyCode: string): string => {
  const currencySymbols: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    AED: 'د.إ',
    LKR: '₨',
    GBP: '£'
  };
  return `${currencySymbols[currencyCode] || currencyCode} ${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`;
};
const PlatformPricingNew = () => {
  // Use the pricing adjustments hook for backend sync
  const {
    adjustments,
    loading: adjustmentsLoading,
    saving,
    updateAdjustment,
    saveAdjustments
  } = useCurrencyAdjustments();

  // Package functionality removed
  const loading = false;

  // Module pricing hooks
  const storePricingINR = useModulesData('store', 'INR', 'annual', 1);
  const storePricingAED = useModulesData('store', 'AED', 'annual', 1);
  const storePricingLKR = useModulesData('store', 'LKR', 'annual', 1);
  const storePricingUSD = useModulesData('store', 'USD', 'annual', 1);
  const storePricingEUR = useModulesData('store', 'EUR', 'annual', 1);
  const estorePricingINR = useModulesData('estore', 'INR', 'annual', 1);
  const estorePricingAED = useModulesData('estore', 'AED', 'annual', 1);
  const estorePricingLKR = useModulesData('estore', 'LKR', 'annual', 1);
  const estorePricingUSD = useModulesData('estore', 'USD', 'annual', 1);
  const estorePricingEUR = useModulesData('estore', 'EUR', 'annual', 1);
  const retailPricingINR = useModulesData('physical_store', 'INR', 'annual', 1);
  const retailPricingAED = useModulesData('physical_store', 'AED', 'annual', 1);
  const retailPricingLKR = useModulesData('physical_store', 'LKR', 'annual', 1);
  const retailPricingUSD = useModulesData('physical_store', 'USD', 'annual', 1);
  const retailPricingEUR = useModulesData('physical_store', 'EUR', 'annual', 1);

  // Calculate adjustment total for currency using merged adjustments
  const calculateAdjustmentTotal = (currency: string) => {
    const ppp = parseFloat(adjustments.ppp[currency] || '1') || 1;
    const marketPercent = parseFloat(adjustments.market[currency] || '0') || 0;
    const marketMultiplier = 1 + marketPercent / 100;
    const adjustmentTotal = ppp * marketMultiplier;
    return adjustmentTotal;
  };

  // Package functionality removed - all pricing calculations return 0
  const handleSave = async () => {
    await saveAdjustments();
  };
  if (adjustmentsLoading || loading) {
    return <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading pricing data...</p>
          </div>
        </div>
      </div>;
  }
  return <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Pricing Management</h1>
            <p className="text-muted-foreground mt-1">Configure pricing for modules</p>
          </div>
        </div>

        <Tabs defaultValue="subscriptions" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="subscriptions" className="flex items-center gap-2">
              <Building2 size={16} />
              SaaS Pricing
            </TabsTrigger>
            <TabsTrigger value="device" className="flex items-center gap-2">
              <Monitor size={16} />
              Device Pricing
            </TabsTrigger>
            <TabsTrigger value="adjustments" className="flex items-center gap-2">
              <Settings size={16} />
              Markup-Down
            </TabsTrigger>
          </TabsList>

          <TabsContent value="subscriptions" className="mt-6">
            <Tabs defaultValue="hospital" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="hospital" className="flex items-center gap-2">
                  <Building2 size={16} />
                  Hospital Pro
                </TabsTrigger>
                <TabsTrigger value="hospital-lite" className="flex items-center gap-2">
                  <Building2 size={16} />
                  Hospital Lite
                </TabsTrigger>
                <TabsTrigger value="retail-store" className="flex items-center gap-2">
                  <Store size={16} />
                  Physical Store
                </TabsTrigger>
                <TabsTrigger value="e-store" className="flex items-center gap-2">
                  <Globe size={16} />
                  E-Store
                </TabsTrigger>
                <TabsTrigger value="app" className="flex items-center gap-2">
                  <Smartphone size={16} />
                  App
                </TabsTrigger>
              </TabsList>

              <TabsContent value="hospital" className="mt-6">
                <div className="space-y-6">
                  {/* HMS Modules */}
                  <div>
                    <HospitalModulesCRUD />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="hospital-lite" className="mt-6">
                <div className="space-y-6">
                  {/* Hospital Lite Modules */}
                  <div>
                    <HospitalModulesCRUD />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="retail-store" className="mt-6">
                <div className="space-y-6">
                  {/* Physical Store Modules */}
                  <div>
                    <PhysicalStoreModulesCRUD />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="e-store" className="mt-6">
                <div className="space-y-6">
                  {/* E-Store Modules */}
                  <div>
                    <EstoresModulesCRUD />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="app" className="mt-6">
                <div className="space-y-6">
                  {/* App Modules */}
                  <div>
                    <AppModulesCRUD />
                  </div>
                  
                  {/* App Features removed */}
                </div>
              </TabsContent>

            </Tabs>
          </TabsContent>

          <TabsContent value="device" className="mt-6">
            <div className="space-y-6">
              {/* Device Modules */}
              <div>
                <DeviceModulesCRUD />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="adjustments" className="mt-6">
            <div className="max-w-4xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="text-primary" />
                    Unified Currency Adjustments
                  </CardTitle>
                  <CardDescription>
                    Configure PPP multipliers, market markup, and subscription discounts for all pricing
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-left">Adjustment Type</TableHead>
                        <TableHead className="text-center">INR</TableHead>
                        <TableHead className="text-center">AED</TableHead>
                        <TableHead className="text-center">LKR</TableHead>
                        <TableHead className="text-center">USD</TableHead>
                        <TableHead className="text-center">EUR</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">PPP (Multiplier)</TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.ppp.INR || '1.0'} onChange={e => updateAdjustment('ppp', 'INR', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.ppp.AED || '1.0'} onChange={e => updateAdjustment('ppp', 'AED', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.ppp.LKR || '1.0'} onChange={e => updateAdjustment('ppp', 'LKR', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.ppp.USD || '1.0'} onChange={e => updateAdjustment('ppp', 'USD', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.ppp.EUR || '1.0'} onChange={e => updateAdjustment('ppp', 'EUR', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Market Markup (%)</TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.market.INR || '0.0'} onChange={e => updateAdjustment('market', 'INR', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.market.AED || '0.0'} onChange={e => updateAdjustment('market', 'AED', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.market.LKR || '0.0'} onChange={e => updateAdjustment('market', 'LKR', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.market.USD || '0.0'} onChange={e => updateAdjustment('market', 'USD', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.market.EUR || '0.0'} onChange={e => updateAdjustment('market', 'EUR', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Subscription Discount (%)</TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.subscription_discount.INR || '0.0'} onChange={e => updateAdjustment('subscription_discount', 'INR', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.subscription_discount.AED || '0.0'} onChange={e => updateAdjustment('subscription_discount', 'AED', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.subscription_discount.LKR || '0.0'} onChange={e => updateAdjustment('subscription_discount', 'LKR', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.subscription_discount.USD || '0.0'} onChange={e => updateAdjustment('subscription_discount', 'USD', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input value={adjustments.subscription_discount.EUR || '0.0'} onChange={e => updateAdjustment('subscription_discount', 'EUR', e.target.value)} className="w-20 h-8 text-center" />
                        </TableCell>
                      </TableRow>
                      <TableRow className="font-medium bg-muted/50">
                        <TableCell className="font-semibold">Combined Effect</TableCell>
                        <TableCell className="text-center">
                          {(calculateAdjustmentTotal('INR') * (1 - parseFloat(adjustments.subscription_discount.INR || '0') / 100)).toFixed(2)}x
                        </TableCell>
                        <TableCell className="text-center">
                          {(calculateAdjustmentTotal('AED') * (1 - parseFloat(adjustments.subscription_discount.AED || '0') / 100)).toFixed(2)}x
                        </TableCell>
                        <TableCell className="text-center">
                          {(calculateAdjustmentTotal('LKR') * (1 - parseFloat(adjustments.subscription_discount.LKR || '0') / 100)).toFixed(2)}x
                        </TableCell>
                        <TableCell className="text-center">
                          {(calculateAdjustmentTotal('USD') * (1 - parseFloat(adjustments.subscription_discount.USD || '0') / 100)).toFixed(2)}x
                        </TableCell>
                        <TableCell className="text-center">
                          {(calculateAdjustmentTotal('EUR') * (1 - parseFloat(adjustments.subscription_discount.EUR || '0') / 100)).toFixed(2)}x
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                  
                  <div className="mt-6 flex justify-end">
                    <Button onClick={handleSave} disabled={saving} className="flex items-center gap-2">
                      <Save size={16} />
                      {saving ? 'Saving...' : 'Save Adjustments'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
};
export default PlatformPricingNew;