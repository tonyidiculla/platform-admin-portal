import React, { Suspense } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Shield, 
  Bell, 
  Server,
  Crown,
  Activity
} from 'lucide-react';

const SystemConfigurationSettings = React.lazy(() => 
  import('@/components/settings/SystemConfigurationSettings')
);

const PlatformAdminManagement = React.lazy(() => 
  import('@/components/settings/PlatformAdminManagement')
);

const NotificationSettings = React.lazy(() => 
  import('@/components/settings/NotificationSettings')
);

const LoadingSpinner = ({ message }: { message: string }) => (
  <div className="flex items-center justify-center p-12">
    <div className="text-center space-y-4">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
      <div className="text-sm text-muted-foreground">{message}</div>
    </div>
  </div>
);

const PlatformSettings: React.FC = () => {
  return (
    <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Platform Settings</h1>
            <p className="text-muted-foreground mt-2">
              Manage platform-wide settings, configurations, and administrative functions
            </p>
          </div>
          <Badge variant="outline" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            System Online
          </Badge>
        </div>

        {/* Settings Tabs */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-0">
            <Tabs defaultValue="system-config" className="w-full">
              <div className="border-b bg-muted/30">
                <TabsList className="grid w-full grid-cols-3 bg-transparent h-auto p-1">
                  <TabsTrigger 
                    value="system-config" 
                    className="flex items-center gap-2 p-4 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                  >
                    <Server className="h-4 w-4" />
                    <span className="hidden sm:block">System Config</span>
                  </TabsTrigger>
                  <TabsTrigger 
                    value="platform-admins" 
                    className="flex items-center gap-2 p-4 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                  >
                    <Crown className="h-4 w-4" />
                    <span className="hidden sm:block">Platform Admins</span>
                  </TabsTrigger>
                  <TabsTrigger 
                    value="notifications" 
                    className="flex items-center gap-2 p-4 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                  >
                    <Bell className="h-4 w-4" />
                    <span className="hidden sm:block">Notifications</span>
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <div className="p-6">
                <TabsContent value="system-config">
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-xl font-semibold flex items-center gap-2">
                        <Server className="h-5 w-5" />
                        System Configuration
                      </h2>
                      <p className="text-muted-foreground">
                        Configure system-wide settings, maintenance mode, and performance parameters
                      </p>
                    </div>
                    <Suspense fallback={<LoadingSpinner message="Loading system configuration..." />}>
                      <SystemConfigurationSettings />
                    </Suspense>
                  </div>
                </TabsContent>

                <TabsContent value="platform-admins">
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-xl font-semibold flex items-center gap-2">
                        <Crown className="h-5 w-5" />
                        Platform Administrator Management
                      </h2>
                      <p className="text-muted-foreground">
                        Manage platform administrators, their roles, and permissions
                      </p>
                    </div>
                    <Suspense fallback={<LoadingSpinner message="Loading platform admin management..." />}>
                      <PlatformAdminManagement />
                    </Suspense>
                  </div>
                </TabsContent>

                <TabsContent value="notifications">
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-xl font-semibold flex items-center gap-2">
                        <Bell className="h-5 w-5" />
                        Notification Settings
                      </h2>
                      <p className="text-muted-foreground">
                        Configure system notifications, alerts, and communication channels
                      </p>
                    </div>
                    <Suspense fallback={<LoadingSpinner message="Loading notification settings..." />}>
                      <NotificationSettings />
                    </Suspense>
                  </div>
                </TabsContent>
                

              </div>
            </Tabs>
          </CardContent>
        </Card>
      </div>
  );
};

export default PlatformSettings;