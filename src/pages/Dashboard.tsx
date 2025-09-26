import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building, CreditCard, PawPrint, Settings, ArrowRight, Handshake, FileText, Users, ExternalLink, Globe, BookOpen, Database, Plus, Ticket, MessageCircle } from "lucide-react";
// Removed legacy useUserRole import - access controlled by RLS

import { usePlatformData } from "@/shared/hooks/usePlatformData";
const PlatformAdmin = () => {
  console.log('🚀 PlatformAdmin component is rendering');

  // Removed legacy role check - access controlled by RLS
  const {
    selectOrganization
  } = usePlatformData();
  const navigate = useNavigate();
  console.log('🔍 PlatformAdmin: usePlatformData loaded');
  const handleOrganizationSelect = async (organizationId: string) => {
    console.log('🏢 PlatformAdmin: Organization selected:', organizationId);
    try {
      // Store the organization ID for the hook to pick up after redirect
      sessionStorage.setItem('recentlySelectedOrganizationId', organizationId);
      await selectOrganization(organizationId);
      console.log('🏢 PlatformAdmin: Organization selection completed, redirecting...');

      // Add a small delay to ensure state updates are processed
      setTimeout(() => {
        navigate('/org-home');
      }, 100);
    } catch (error) {
      console.error('🚫 PlatformAdmin: Error selecting organization:', error);
    }
  };

  // Removed loading and role checks - access controlled by RLS

  return <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">

      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Platform Administration</h1>
          <p className="text-muted-foreground mt-1">Manage platform-wide settings and configurations</p>
        </div>
      </div>

      {/* Platform Features Navigation */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Features</CardTitle>
          <CardDescription>
            Access different platform administration areas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Organization Management */}
            <div className="group">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:bg-primary/5" asChild>
                <Link to="/organizations">
                  <Building className="h-6 w-6 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">Organizations & Entities</div>
                    <div className="text-xs text-muted-foreground">Manage all organizations</div>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>
            
            {/* Pricing Management */}
            <div className="group">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:bg-primary/5" asChild>
                <Link to="/pricing">
                  <CreditCard className="h-6 w-6 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">Pricing Management</div>
                    <div className="text-xs text-muted-foreground">Modules & subscriptions</div>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>

            {/* Global Coupon Management */}
            <div className="group">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:bg-primary/5" asChild>
                <Link to="/coupons">
                  <Ticket className="h-6 w-6 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">Global Coupon Management</div>
                    <div className="text-xs text-muted-foreground">Manage coupons across all currencies</div>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>            {/* Channel Partners */}
            <div className="group">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:bg-primary/5" asChild>
                <Link to="/channel-partners">
                  <Handshake className="h-6 w-6 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">Channel Partners</div>
                    <div className="text-xs text-muted-foreground">Sales partners & territories</div>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>

            {/* Platform Settings */}
            <div className="group">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:bg-primary/5" asChild>
                <Link to="/settings">
                  <Settings className="h-6 w-6 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">Platform Settings</div>
                    <div className="text-xs text-muted-foreground">Users, roles & system config</div>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>

            {/* Pet Management */}
            <div className="group">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:bg-primary/5" asChild>
                <Link to="/pets">
                  <PawPrint className="h-6 w-6 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">Pet Management</div>
                    <div className="text-xs text-muted-foreground">Directory, species & breeds</div>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>

            {/* User Management */}
            <div className="group">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:bg-primary/5" asChild>
                <Link to="/users">
                  <Users className="h-6 w-6 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">User Management</div>
                    <div className="text-xs text-muted-foreground">Platform users & permissions</div>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>

            {/* Team Chat - Coming Soon */}
            <div className="group">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:bg-secondary/50 opacity-60 cursor-not-allowed" disabled>
                <MessageCircle className="h-6 w-6 text-muted-foreground" />
                <div className="text-center">
                  <div className="font-medium text-muted-foreground">Team Chat</div>
                  <div className="text-xs text-muted-foreground">Coming Soon</div>
                </div>
              </Button>
            </div>

            {/* EMR Management */}
            <div className="group">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:bg-primary/5" asChild>
                <Link to="/emr">
                  <FileText className="h-6 w-6 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">EMR Management</div>
                    <div className="text-xs text-muted-foreground">Electronic Medical Records oversight</div>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>

            {/* Platform Subscriptions */}
            <div className="group">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:bg-primary/5" asChild>
                <Link to="/subscriptions">
                  <Building className="h-6 w-6 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">Platform Subscriptions</div>
                    <div className="text-xs text-muted-foreground">User subscriptions & billing</div>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>


          </div>
        </CardContent>
      </Card>
      </div>
    </div>;
};
export default PlatformAdmin;