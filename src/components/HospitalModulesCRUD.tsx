import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, ChevronDown, ChevronRight, Package, Layers, RefreshCw } from 'lucide-react';
import { useHospitalModules } from '@/shared/hooks/useHospitalModules';

interface HospitalModulesDisplayProps {
  className?: string;
}

export const HospitalModulesDisplay: React.FC<HospitalModulesDisplayProps> = ({ 
  className = '' 
}) => {
  const { modules, loading, error, refetch } = useHospitalModules();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading HMS Modules...
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-destructive">Error Loading HMS Modules</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={refetch} variant="outline" size="sm">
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
          <CardTitle>HMS Modules</CardTitle>
          <CardDescription>
            No HMS modules available
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Hospital Management System (HMS) Modules
            </CardTitle>
            <CardDescription>
              Available HMS modules
            </CardDescription>
          </div>
          <Button onClick={refetch} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {modules.map((module) => (
          <div key={module.id} className="border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Package className="h-5 w-5 text-primary" />
                <div>
                  <h3 className="font-semibold">{module.module_display_name}</h3>
                  <p className="text-sm text-muted-foreground">{module.module_description}</p>
                </div>
              </div>
              <Badge variant="outline">
                {formatCurrency(module.base_price)}/month
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default HospitalModulesDisplay;