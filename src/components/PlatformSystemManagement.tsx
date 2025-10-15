import React from 'react';
import { 
  Database, Monitor, RefreshCcw, Shield, Wrench, Server, Cloud, 
  Activity, BarChart3, Settings, Lock, FileText, Users, Globe,
  AlertTriangle, Zap, CheckCircle, TrendingUp, Cpu, HardDrive
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const PlatformSystemManagement = () => {
  const navigate = useNavigate();

  // Platform Infrastructure Modules
  const infrastructureModules = [
    {
      title: 'Database Management',
      description: 'Multi-tenant database administration, backups, scaling, and optimization',
      icon: Database,
      route: '/platform/database',
      color: 'bg-slate-600',
      bgColor: 'bg-slate-50 hover:bg-slate-100',
      textColor: 'text-slate-700'
    },
    {
      title: 'System Monitoring',
      description: 'Platform-wide performance monitoring, uptime tracking, and health checks',
      icon: Monitor,
      route: '/platform/monitoring',
      color: 'bg-emerald-600',
      bgColor: 'bg-emerald-50 hover:bg-emerald-100',
      textColor: 'text-emerald-700'
    },
    {
      title: 'Server Management',
      description: 'Cloud infrastructure, server provisioning, and resource allocation',
      icon: Server,
      route: '/platform/servers',
      color: 'bg-blue-600',
      bgColor: 'bg-blue-50 hover:bg-blue-100',
      textColor: 'text-blue-700'
    },
    {
      title: 'Load Balancing',
      description: 'Traffic distribution, auto-scaling, and performance optimization',
      icon: Cpu,
      route: '/platform/load-balancer',
      color: 'bg-purple-600',
      bgColor: 'bg-purple-50 hover:bg-purple-100',
      textColor: 'text-purple-700'
    },
    {
      title: 'Storage Management',
      description: 'File storage, CDN management, and data archival systems',
      icon: HardDrive,
      route: '/platform/storage',
      color: 'bg-orange-600',
      bgColor: 'bg-orange-50 hover:bg-orange-100',
      textColor: 'text-orange-700'
    }
  ];

  // Platform Security & Compliance Modules
  const securityModules = [
    {
      title: 'Security Center',
      description: 'Platform-wide security policies, threat detection, and vulnerability management',
      icon: Shield,
      route: '/platform/security',
      color: 'bg-red-600',
      bgColor: 'bg-red-50 hover:bg-red-100',
      textColor: 'text-red-700'
    },
    {
      title: 'Compliance Management',
      description: 'HIPAA, SOC2, GDPR compliance monitoring and audit trail management',
      icon: CheckCircle,
      route: '/platform/compliance',
      color: 'bg-green-600',
      bgColor: 'bg-green-50 hover:bg-green-100',
      textColor: 'text-green-700'
    },
    {
      title: 'Access Control',
      description: 'Platform-level authentication, authorization, and identity management',
      icon: Lock,
      route: '/platform/access-control',
      color: 'bg-indigo-600',
      bgColor: 'bg-indigo-50 hover:bg-indigo-100',
      textColor: 'text-indigo-700'
    },
    {
      title: 'Audit Logs',
      description: 'System-wide audit logging, forensic analysis, and compliance reporting',
      icon: FileText,
      route: '/platform/audit-logs',
      color: 'bg-gray-600',
      bgColor: 'bg-gray-50 hover:bg-gray-100',
      textColor: 'text-gray-700'
    },
    {
      title: 'Incident Response',
      description: 'Security incident management, breach response, and recovery procedures',
      icon: AlertTriangle,
      route: '/platform/incidents',
      color: 'bg-yellow-600',
      bgColor: 'bg-yellow-50 hover:bg-yellow-100',
      textColor: 'text-yellow-700'
    }
  ];

  // Platform Integration & API Management
  const integrationModules = [
    {
      title: 'API Management',
      description: 'Platform API gateway, rate limiting, and third-party integration management',
      icon: RefreshCcw,
      route: '/platform/api-management',
      color: 'bg-amber-600',
      bgColor: 'bg-amber-50 hover:bg-amber-100',
      textColor: 'text-amber-700'
    },
    {
      title: 'Webhook Management',
      description: 'Platform webhooks, event streaming, and real-time notifications',
      icon: Zap,
      route: '/platform/webhooks',
      color: 'bg-cyan-600',
      bgColor: 'bg-cyan-50 hover:bg-cyan-100',
      textColor: 'text-cyan-700'
    },
    {
      title: 'External Integrations',
      description: 'Third-party service integrations, payment gateways, and external APIs',
      icon: Globe,
      route: '/platform/integrations',
      color: 'bg-teal-600',
      bgColor: 'bg-teal-50 hover:bg-teal-100',
      textColor: 'text-teal-700'
    },
    {
      title: 'Data Pipelines',
      description: 'ETL processes, data synchronization, and cross-tenant data flows',
      icon: Activity,
      route: '/platform/data-pipelines',
      color: 'bg-rose-600',
      bgColor: 'bg-rose-50 hover:bg-rose-100',
      textColor: 'text-rose-700'
    }
  ];

  // Platform Administration & Tools
  const administrationModules = [
    {
      title: 'Multi-Tenant Admin',
      description: 'Cross-organization management, tenant provisioning, and resource allocation',
      icon: Users,
      route: '/platform/multi-tenant',
      color: 'bg-violet-600',
      bgColor: 'bg-violet-50 hover:bg-violet-100',
      textColor: 'text-violet-700'
    },
    {
      title: 'System Tools',
      description: 'Platform maintenance tools, diagnostic utilities, and system administration',
      icon: Wrench,
      route: '/platform/tools',
      color: 'bg-yellow-600',
      bgColor: 'bg-yellow-50 hover:bg-yellow-100',
      textColor: 'text-yellow-700'
    },
    {
      title: 'Deployment Management',
      description: 'Application deployment, version control, and release management',
      icon: Cloud,
      route: '/platform/deployment',
      color: 'bg-blue-700',
      bgColor: 'bg-blue-50 hover:bg-blue-100',
      textColor: 'text-blue-800'
    },
    {
      title: 'Platform Analytics',
      description: 'SaaS metrics, usage analytics, performance insights, and business intelligence',
      icon: BarChart3,
      route: '/platform/analytics',
      color: 'bg-purple-700',
      bgColor: 'bg-purple-50 hover:bg-purple-100',
      textColor: 'text-purple-800'
    },
    {
      title: 'Resource Optimization',
      description: 'Cost optimization, resource utilization analysis, and capacity planning',
      icon: TrendingUp,
      route: '/platform/optimization',
      color: 'bg-green-700',
      bgColor: 'bg-green-50 hover:bg-green-100',
      textColor: 'text-green-800'
    }
  ];

  const renderModuleSection = (title: string, description: string, modules: any[], sectionIcon: any) => {
    const SectionIcon = sectionIcon;
    return (
      <Card key={title} className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <SectionIcon className="h-6 w-6" />
            {title}
          </CardTitle>
          <CardDescription className="text-lg">
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => {
              const IconComponent = module.icon;
              return (
                <Card 
                  key={module.route} 
                  className={`${module.bgColor} border-0 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer group`}
                  onClick={() => navigate(module.route)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${module.color} text-white`}>
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <CardTitle className={`text-lg font-semibold ${module.textColor}`}>
                        {module.title}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-gray-600 mb-4">
                      {module.description}
                    </CardDescription>
                    <Button variant="outline" size="sm" className="w-full group-hover:bg-white">
                      Access Module
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 mb-4">
            Platform System Management
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Comprehensive SaaS platform administration for infrastructure, security, integrations, 
            and multi-tenant operations. These modules are exclusively available to platform administrators.
          </p>
        </div>

        {/* Platform Infrastructure */}
        {renderModuleSection(
          "Platform Infrastructure", 
          "Core infrastructure management, database administration, and system monitoring",
          infrastructureModules,
          Server
        )}

        {/* Security & Compliance */}
        {renderModuleSection(
          "Security & Compliance", 
          "Platform-wide security, compliance management, and audit systems",
          securityModules,
          Shield
        )}

        {/* Integration & API Management */}
        {renderModuleSection(
          "Integration & API Management", 
          "API gateway, webhooks, external integrations, and data pipeline management",
          integrationModules,
          RefreshCcw
        )}

        {/* Platform Administration */}
        {renderModuleSection(
          "Platform Administration", 
          "Multi-tenant management, system tools, deployment, and platform analytics",
          administrationModules,
          Settings
        )}

      </div>
    </div>
  );
};

export default PlatformSystemManagement;