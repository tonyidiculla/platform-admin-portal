import React, { useEffect } from 'react';
import { 
  Users, TrendingUp, DollarSign, MapPin, BarChart3, Activity, Settings,
  Handshake, Target, Award
} from 'lucide-react';
import { EntityModulesDisplay } from '@/components/EntityModulesDisplay';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEntity } from '@/contexts/EntityContext';

const ChannelPartnerHome = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { entityName, selectedEntityId, selectedEntityType, setSelectedEntity } = useEntity();

  // Handle entity selection from navigation state
  useEffect(() => {
    const state = location.state as { selectedEntityId?: string; selectedEntityType?: 'channel_partner' } | null;
    if (state?.selectedEntityId && state?.selectedEntityType && !selectedEntityId) {
      console.log('🤝 Channel Partner Home: Setting entity from navigation state:', state);
      setSelectedEntity(state.selectedEntityId, state.selectedEntityType);
    }
  }, [location.state, selectedEntityId, setSelectedEntity]);

  const quickActions = [
    {
      title: 'Partner Management',
      description: 'Manage partner relationships and accounts',
      icon: Handshake,
      route: '/channel-partners',
      color: 'bg-blue-600'
    },
    {
      title: 'Sales Analytics',
      description: 'View sales performance and analytics',
      icon: BarChart3,
      route: '/analytics-standalone',
      color: 'bg-green-600'
    },
    {
      title: 'Commission Tracking',
      description: 'Track commissions and payouts',
      icon: DollarSign,
      route: '/financial',
      color: 'bg-purple-600'
    },
    {
      title: 'Territory Management',
      description: 'Manage territories and coverage areas',
      icon: MapPin,
      route: '/channel-partners',
      color: 'bg-orange-600'
    },
  ];

  const metrics = [
    { label: 'Active Partners', value: '47', icon: Users, trend: 'up' as const },
    { label: 'Monthly Sales', value: '$18,240', icon: DollarSign, trend: 'up' as const },
    { label: 'Commission Earned', value: '$2,180', icon: Award, trend: 'up' as const },
    { label: 'Territory Coverage', value: '85%', icon: Target, trend: 'up' as const },
  ];

  // Generate dynamic title and description based on selected entity
  const dashboardTitle = selectedEntityId && entityName 
    ? `${entityName} Partner Dashboard` 
    : 'Channel Partner Dashboard';
    
  const dashboardDescription = selectedEntityId && entityName
    ? `Welcome to ${entityName} - Channel Partner Management System`
    : selectedEntityId 
      ? 'Welcome to the Channel Partner Management System'
      : 'Please select a channel partner to continue';

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Dashboard Header */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Handshake className="h-6 w-6" />
              {dashboardTitle}
            </CardTitle>
            <CardDescription>{dashboardDescription}</CardDescription>
          </CardHeader>
        </Card>

        {/* Overview Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Partner Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {metrics.map((metric) => (
                <Card key={metric.label}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground font-medium">{metric.label}</p>
                        <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                      </div>
                      {metric.icon && <metric.icon className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Entity Modules Section */}
        {selectedEntityId && selectedEntityType && (
          <EntityModulesDisplay 
            entityId={selectedEntityId}
            entityType={selectedEntityType}
          />
        )}

        {/* Partner Operations Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Partner Operations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {quickActions.map((action) => (
                <Card 
                  key={action.route} 
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(action.route)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center space-x-2">
                      <div className={`p-2 rounded-lg ${action.color} text-white`}>
                        <action.icon className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-lg font-semibold">{action.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{action.description}</CardDescription>
                    <Button variant="outline" size="sm" className="mt-4 w-full">
                      Access Module
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ChannelPartnerHome;