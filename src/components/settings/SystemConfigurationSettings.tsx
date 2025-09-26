import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  Settings, 
  Server, 
  Shield, 
  Bell, 
  Database, 
  Clock, 
  AlertTriangle,
  Activity,
  Globe,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';

interface SystemConfig {
  maintenance_mode: boolean;
  maintenance_message: string;
  max_api_requests_per_minute: number;
  max_file_upload_size_mb: number;
  session_timeout_minutes: number;
  password_min_length: number;
  require_2fa: boolean;
  allow_user_registration: boolean;
  email_verification_required: boolean;
  max_organizations_per_user: number;
  backup_retention_days: number;
  audit_log_retention_days: number;
}

const SystemConfigurationSettings: React.FC = () => {
  const [config, setConfig] = useState<SystemConfig>({
    maintenance_mode: false,
    maintenance_message: 'System is currently under maintenance. Please try again later.',
    max_api_requests_per_minute: 100,
    max_file_upload_size_mb: 50,
    session_timeout_minutes: 480,
    password_min_length: 8,
    require_2fa: false,
    allow_user_registration: true,
    email_verification_required: true,
    max_organizations_per_user: 5,
    backup_retention_days: 30,
    audit_log_retention_days: 90
  });
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSystemConfig();
  }, []);

  const fetchSystemConfig = async () => {
    setLoading(true);
    try {
      // For now, using default config since we don't have a system config table
      // In a real implementation, you'd fetch from a system_config table
      console.log('Loading system configuration...');
    } catch (error) {
      console.error('Error fetching system config:', error);
      toast({
        title: "Error",
        description: "Failed to load system configuration",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const saveConfig = async () => {
    setSaving(true);
    try {
      // Mock save for now - in real implementation would save to system_config table
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Settings Saved",
        description: "System configuration has been updated successfully",
      });
    } catch (error) {
      console.error('Error saving system config:', error);
      toast({
        title: "Error",
        description: "Failed to save system configuration",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const updateConfig = (key: keyof SystemConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <Card>
            <CardContent className="p-6">
              <div className="h-4 bg-gray-300 rounded w-1/4 mb-4"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-300 rounded"></div>
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Status
          </CardTitle>
          <CardDescription>
            Monitor and control system-wide status and maintenance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="maintenance-mode">Maintenance Mode</Label>
              <div className="text-sm text-muted-foreground">
                Put the system in maintenance mode to prevent user access
              </div>
            </div>
            <Switch
              id="maintenance-mode"
              checked={config.maintenance_mode}
              onCheckedChange={(checked) => updateConfig('maintenance_mode', checked)}
            />
          </div>
          
          {config.maintenance_mode && (
            <div className="space-y-2">
              <Label htmlFor="maintenance-message">Maintenance Message</Label>
              <Textarea
                id="maintenance-message"
                value={config.maintenance_message}
                onChange={(e) => updateConfig('maintenance_message', e.target.value)}
                placeholder="Enter message to display to users during maintenance"
                rows={3}
              />
            </div>
          )}
          
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium">System Online</span>
            </div>
            <Badge variant="secondary">Last Updated: {new Date().toLocaleString()}</Badge>
          </div>
        </CardContent>
      </Card>

      {/* API & Performance Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            API & Performance
          </CardTitle>
          <CardDescription>
            Configure API limits and performance settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="api-rate-limit">API Rate Limit (requests/minute)</Label>
              <Input
                id="api-rate-limit"
                type="number"
                value={config.max_api_requests_per_minute}
                onChange={(e) => updateConfig('max_api_requests_per_minute', parseInt(e.target.value))}
                min={1}
                max={1000}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="upload-size">Max File Upload Size (MB)</Label>
              <Input
                id="upload-size"
                type="number"
                value={config.max_file_upload_size_mb}
                onChange={(e) => updateConfig('max_file_upload_size_mb', parseInt(e.target.value))}
                min={1}
                max={500}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="session-timeout">Session Timeout (minutes)</Label>
              <Input
                id="session-timeout"
                type="number"
                value={config.session_timeout_minutes}
                onChange={(e) => updateConfig('session_timeout_minutes', parseInt(e.target.value))}
                min={30}
                max={1440}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Settings
          </CardTitle>
          <CardDescription>
            Configure security policies and requirements
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password-length">Minimum Password Length</Label>
                <Input
                  id="password-length"
                  type="number"
                  value={config.password_min_length}
                  onChange={(e) => updateConfig('password_min_length', parseInt(e.target.value))}
                  min={6}
                  max={32}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="require-2fa">Require Two-Factor Authentication</Label>
                  <div className="text-sm text-muted-foreground">
                    Force all users to enable 2FA
                  </div>
                </div>
                <Switch
                  id="require-2fa"
                  checked={config.require_2fa}
                  onCheckedChange={(checked) => updateConfig('require_2fa', checked)}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="user-registration">Allow User Registration</Label>
                  <div className="text-sm text-muted-foreground">
                    Allow new users to register
                  </div>
                </div>
                <Switch
                  id="user-registration"
                  checked={config.allow_user_registration}
                  onCheckedChange={(checked) => updateConfig('allow_user_registration', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-verification">Email Verification Required</Label>
                  <div className="text-sm text-muted-foreground">
                    Require email verification for new accounts
                  </div>
                </div>
                <Switch
                  id="email-verification"
                  checked={config.email_verification_required}
                  onCheckedChange={(checked) => updateConfig('email_verification_required', checked)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Data Management
          </CardTitle>
          <CardDescription>
            Configure data retention and backup settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="max-orgs">Max Organizations per User</Label>
              <Input
                id="max-orgs"
                type="number"
                value={config.max_organizations_per_user}
                onChange={(e) => updateConfig('max_organizations_per_user', parseInt(e.target.value))}
                min={1}
                max={50}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="backup-retention">Backup Retention (days)</Label>
              <Input
                id="backup-retention"
                type="number"
                value={config.backup_retention_days}
                onChange={(e) => updateConfig('backup_retention_days', parseInt(e.target.value))}
                min={7}
                max={365}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="audit-retention">Audit Log Retention (days)</Label>
              <Input
                id="audit-retention"
                type="number"
                value={config.audit_log_retention_days}
                onChange={(e) => updateConfig('audit_log_retention_days', parseInt(e.target.value))}
                min={30}
                max={730}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={saveConfig} 
          disabled={saving}
          className="min-w-32"
        >
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
};

export default SystemConfigurationSettings;