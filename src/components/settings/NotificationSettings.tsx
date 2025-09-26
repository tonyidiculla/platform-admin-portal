import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  Bell, 
  Mail, 
  MessageSquare, 
  Smartphone, 
  AlertTriangle,
  CheckCircle,
  Settings,
  Send
} from 'lucide-react';

interface NotificationConfig {
  email_notifications_enabled: boolean;
  sms_notifications_enabled: boolean;
  push_notifications_enabled: boolean;
  system_alerts_enabled: boolean;
  maintenance_notifications: boolean;
  security_alerts: boolean;
  user_registration_alerts: boolean;
  billing_alerts: boolean;
  performance_alerts: boolean;
  error_threshold: number;
  notification_frequency: 'immediate' | 'hourly' | 'daily';
  admin_email: string;
  backup_admin_email: string;
  webhook_url: string;
  slack_webhook_url: string;
}

const NotificationSettings: React.FC = () => {
  const [config, setConfig] = useState<NotificationConfig>({
    email_notifications_enabled: true,
    sms_notifications_enabled: false,
    push_notifications_enabled: true,
    system_alerts_enabled: true,
    maintenance_notifications: true,
    security_alerts: true,
    user_registration_alerts: true,
    billing_alerts: true,
    performance_alerts: true,
    error_threshold: 10,
    notification_frequency: 'immediate',
    admin_email: 'admin@platform.com',
    backup_admin_email: '',
    webhook_url: '',
    slack_webhook_url: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchNotificationConfig();
  }, []);

  const fetchNotificationConfig = async () => {
    setLoading(true);
    try {
      // Mock load - in real implementation would fetch from database
      console.log('Loading notification configuration...');
    } catch (error) {
      console.error('Error fetching notification config:', error);
      toast({
        title: "Error",
        description: "Failed to load notification configuration",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const saveConfig = async () => {
    setSaving(true);
    try {
      // Mock save - in real implementation would save to database
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Settings Saved",
        description: "Notification configuration has been updated successfully",
      });
    } catch (error) {
      console.error('Error saving notification config:', error);
      toast({
        title: "Error",
        description: "Failed to save notification configuration",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const sendTestEmail = async () => {
    setTestingEmail(true);
    try {
      // Mock test email - in real implementation would send actual test email
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Test Email Sent",
        description: `Test notification sent to ${config.admin_email}`,
      });
    } catch (error) {
      console.error('Error sending test email:', error);
      toast({
        title: "Error",
        description: "Failed to send test email",
        variant: "destructive"
      });
    } finally {
      setTestingEmail(false);
    }
  };

  const updateConfig = (key: keyof NotificationConfig, value: any) => {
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
      {/* Notification Channels */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Channels
          </CardTitle>
          <CardDescription>
            Configure which notification channels are enabled
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-blue-500" />
                  <div className="space-y-0.5">
                    <Label>Email Notifications</Label>
                    <div className="text-sm text-muted-foreground">
                      Send notifications via email
                    </div>
                  </div>
                </div>
                <Switch
                  checked={config.email_notifications_enabled}
                  onCheckedChange={(checked) => updateConfig('email_notifications_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Smartphone className="h-5 w-5 text-green-500" />
                  <div className="space-y-0.5">
                    <Label>SMS Notifications</Label>
                    <div className="text-sm text-muted-foreground">
                      Send critical alerts via SMS
                    </div>
                  </div>
                </div>
                <Switch
                  checked={config.sms_notifications_enabled}
                  onCheckedChange={(checked) => updateConfig('sms_notifications_enabled', checked)}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Bell className="h-5 w-5 text-orange-500" />
                  <div className="space-y-0.5">
                    <Label>Push Notifications</Label>
                    <div className="text-sm text-muted-foreground">
                      Browser push notifications
                    </div>
                  </div>
                </div>
                <Switch
                  checked={config.push_notifications_enabled}
                  onCheckedChange={(checked) => updateConfig('push_notifications_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <MessageSquare className="h-5 w-5 text-purple-500" />
                  <div className="space-y-0.5">
                    <Label>System Alerts</Label>
                    <div className="text-sm text-muted-foreground">
                      Internal system notifications
                    </div>
                  </div>
                </div>
                <Switch
                  checked={config.system_alerts_enabled}
                  onCheckedChange={(checked) => updateConfig('system_alerts_enabled', checked)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alert Types */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Alert Types
          </CardTitle>
          <CardDescription>
            Configure which types of alerts you want to receive
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'maintenance_notifications', label: 'Maintenance Notifications', desc: 'Scheduled maintenance alerts' },
              { key: 'security_alerts', label: 'Security Alerts', desc: 'Security incidents and threats' },
              { key: 'user_registration_alerts', label: 'User Registration', desc: 'New user sign-ups' },
              { key: 'billing_alerts', label: 'Billing Alerts', desc: 'Payment and billing issues' },
              { key: 'performance_alerts', label: 'Performance Alerts', desc: 'System performance issues' }
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="space-y-0.5">
                  <Label>{label}</Label>
                  <div className="text-sm text-muted-foreground">{desc}</div>
                </div>
                <Switch
                  checked={config[key as keyof NotificationConfig] as boolean}
                  onCheckedChange={(checked) => updateConfig(key as keyof NotificationConfig, checked)}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuration
          </CardTitle>
          <CardDescription>
            Configure notification settings and thresholds
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="error-threshold">Error Threshold</Label>
              <Input
                id="error-threshold"
                type="number"
                value={config.error_threshold}
                onChange={(e) => updateConfig('error_threshold', parseInt(e.target.value))}
                min={1}
                max={100}
              />
              <div className="text-sm text-muted-foreground">
                Send alerts when errors exceed this threshold per hour
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="frequency">Notification Frequency</Label>
              <Select 
                value={config.notification_frequency} 
                onValueChange={(value: 'immediate' | 'hourly' | 'daily') => 
                  updateConfig('notification_frequency', value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immediate</SelectItem>
                  <SelectItem value="hourly">Hourly Digest</SelectItem>
                  <SelectItem value="daily">Daily Digest</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Contact Information
          </CardTitle>
          <CardDescription>
            Configure who receives notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Primary Admin Email</Label>
              <div className="flex space-x-2">
                <Input
                  id="admin-email"
                  type="email"
                  value={config.admin_email}
                  onChange={(e) => updateConfig('admin_email', e.target.value)}
                  placeholder="admin@platform.com"
                />
                <Button 
                  variant="outline" 
                  onClick={sendTestEmail}
                  disabled={testingEmail || !config.admin_email}
                  className="shrink-0"
                >
                  {testingEmail ? (
                    "Sending..."
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Test
                    </>
                  )}
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="backup-email">Backup Admin Email</Label>
              <Input
                id="backup-email"
                type="email"
                value={config.backup_admin_email}
                onChange={(e) => updateConfig('backup_admin_email', e.target.value)}
                placeholder="backup@platform.com"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Integrations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            External Integrations
          </CardTitle>
          <CardDescription>
            Configure external notification services
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="webhook-url">Webhook URL</Label>
              <Input
                id="webhook-url"
                type="url"
                value={config.webhook_url}
                onChange={(e) => updateConfig('webhook_url', e.target.value)}
                placeholder="https://your-app.com/webhook"
              />
              <div className="text-sm text-muted-foreground">
                Send notifications to external webhook endpoint
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="slack-webhook">Slack Webhook URL</Label>
              <Input
                id="slack-webhook"
                type="url"
                value={config.slack_webhook_url}
                onChange={(e) => updateConfig('slack_webhook_url', e.target.value)}
                placeholder="https://hooks.slack.com/services/..."
              />
              <div className="text-sm text-muted-foreground">
                Send notifications to Slack channel
              </div>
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

export default NotificationSettings;