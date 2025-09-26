import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const DeviceModulesCRUD = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Device Modules</CardTitle>
        <CardDescription>
          Manage modules for connected devices and IoT systems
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

export default DeviceModulesCRUD;