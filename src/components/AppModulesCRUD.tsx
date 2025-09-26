import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const AppModulesCRUD = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>App Modules</CardTitle>
        <CardDescription>
          Manage mobile application modules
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

export default AppModulesCRUD;