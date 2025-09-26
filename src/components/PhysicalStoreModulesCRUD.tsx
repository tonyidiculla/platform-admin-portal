import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const PhysicalStoreModulesCRUD = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Physical Store Modules</CardTitle>
        <CardDescription>
          Manage modules for physical store locations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center p-8">
          <Badge variant="secondary">Feature Coming Soon</Badge>
        </div>
      </CardContent>
    </Card>
  );
};

export default PhysicalStoreModulesCRUD;