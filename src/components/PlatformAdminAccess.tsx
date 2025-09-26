import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const PlatformAdminAccess = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Platform Admin Access</CardTitle>
        <CardDescription>
          Manage platform administrator access and permissions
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

export default PlatformAdminAccess;