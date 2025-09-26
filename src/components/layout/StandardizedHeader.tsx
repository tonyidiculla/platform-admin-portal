import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Building2, LogOut, User, Home } from "lucide-react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/shared/hooks/use-toast";
import { useAuth } from "@/shared/contexts/AuthContext";
import { useEntity } from "@/shared/contexts/EntityContext";
import { useHospitalBranding } from "@/shared/hooks/useHospitalBranding";
import { useOrganizationBranding } from "@/shared/hooks/useOrganizationBranding";
import { useCombinedBranding } from "@/shared/hooks/useCombinedBranding";
import { useOrganization } from "@/shared/contexts/OrganizationContext";
import { usePlatformData } from "@/shared/hooks/usePlatformData";
import UniversalEntitySwitcher from "./PlatformEntitySwitcher";

interface StandardizedHeaderProps {
  type: 'platform' | 'organization' | 'entity';
  title?: string;
  subtitle?: string;
  homeRoute?: string;
}

const StandardizedHeader = ({ 
  type, 
  title, 
  subtitle,
  homeRoute
}: StandardizedHeaderProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { role, user, privilegeLevel } = useAuth();
  const { entityName } = useEntity();
  const hospitalBranding = useHospitalBranding();
  const organizationBranding = useOrganizationBranding();
  const combinedBranding = useCombinedBranding();
  const { settings: organizationSettings } = useOrganization();
  const { selectedOrganization } = usePlatformData();
  const { toast } = useToast();
  const [dynamicOrgData, setDynamicOrgData] = useState<{name: string, logo_url?: string, brand_name?: string} | null>(null);

  useEffect(() => {
    if (type === 'organization') {
      fetchDynamicOrganizationData();
    }
  }, [user, type, params.organizationId]);

  const fetchDynamicOrganizationData = async () => {
    // Only fetch organization data for organization-level pages, not platform pages
    const organizationId = params.organizationId || selectedOrganization?.id;
    
    if (!organizationId || type === 'platform') return;

    try {
      // Fetch organization data and branding
      const [orgResponse, brandingResponse] = await Promise.all([
        supabase
          .schema('global')
          .from('entity_master_l01')
          .select('entity_id, entity_name, entity_platform_id')
          .eq('entity_id', organizationId)
          .single(),
        supabase
          .schema('global')
          .from('entity_master_l01')
          .select('entity_name')
          .eq('entity_id', organizationId)
          .eq('entity_type', 'organization')
          .maybeSingle()
      ]);

      if (orgResponse.data) {
        setDynamicOrgData({
          name: orgResponse.data.entity_name,
          logo_url: null, // Logo functionality will be restored after migration
          brand_name: brandingResponse.data?.entity_name || null
        });
      }
    } catch (error) {
      console.error('Failed to fetch organization data:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      toast({
        title: "Signed out successfully",
        description: "You have been logged out of the system.",
      });
      navigate('/auth');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to sign out.",
        variant: "destructive",
      });
    }
  };

  // Use the homeRoute prop directly - no duplicate logic needed
  const getEffectiveHomeRoute = () => {
    return homeRoute || '/';
  };

  const getLogoAndTitle = () => {
    switch (type) {
      case 'platform':
        // Use dynamic platform name if available, otherwise fallback to generic platform name
        const platformName = selectedOrganization?.name || "Platform Admin Portal";
        return {
          logo: "/lovable-uploads/3e5ec7a3-b0f5-4d98-8c98-b6cdb00a4da8.png",
          logoAlt: "Platform Management Portal Logo",
          title: title || platformName,
          subtitle: subtitle || "Platform Management Portal"
        };
      
      case 'organization':
        const orgLogo = dynamicOrgData?.logo_url || organizationBranding?.logo;
        const orgName = selectedOrganization?.name || dynamicOrgData?.name || organizationSettings?.organizationName;
        const orgBrandName = dynamicOrgData?.brand_name || orgName;
        
        return {
          logo: orgLogo || null,
          logoAlt: orgBrandName || orgName || "Organization Logo", 
          title: title || orgBrandName || orgName || "Organization Portal",
          subtitle: subtitle || "Organization Management Portal"
        };
      
      case 'entity':
      default:
        return {
          logo: combinedBranding?.logo || null,
          logoAlt: entityName || "Entity Logo",
          title: title || entityName || "Hospital Management System",
          subtitle: subtitle || "Hospital Management System"
        };
    }
  };

  const getRoleDisplay = () => {
    // Use context-aware privilege level for role display
    if (privilegeLevel === 'platform_admin') {
      return "Platform Admin";
    }
    
    if (privilegeLevel === 'organization_admin') {
      return "Org Admin";
    }
    
    if (privilegeLevel === 'entity_admin') {
      return "Hospital Admin";
    }
    
    // Fallback to role-based display
    if (type === 'organization' && role === 'admin') {
      return "Org Admin";
    }
    
    if (type === 'entity' && role === 'admin') {
      return "Hospital Admin";
    }
    
    return role || "User";
  };

  const { logo, logoAlt, title: headerTitle, subtitle: headerSubtitle } = getLogoAndTitle();

  return (
    <div className="bg-white border-b shadow-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Left side - Logo and Title */}
          <div className="flex items-center space-x-3">
            {/* Logo */}
            <div 
              className="h-8 w-8 rounded-lg overflow-hidden bg-white border shadow-sm flex-shrink-0 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                const targetRoute = getEffectiveHomeRoute();
                console.log('🏠 StandardizedHeader Logo clicked, navigating to:', targetRoute);
                navigate(targetRoute);
              }}
            >
              {logo ? (
                <img
                  src={logo}
                  alt={logoAlt}
                  className="w-full h-full object-contain"
                  style={{ display: 'block' }}
                  onLoad={() => {
                    console.log('✅ Logo loaded successfully:', logo);
                  }}
                  onError={(e) => {
                    console.error('❌ Logo failed to load:', logo);
                    console.error('Image error event:', e);
                    e.currentTarget.style.display = 'none';
                    const parent = e.currentTarget.parentElement;
                    if (parent) {
                      parent.innerHTML = `<div class="w-full h-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"><svg class="h-4 w-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0H5m14 0a2 2 0 01-2 2H5a2 2 0 01-2-2m14 0V9a2 2 0 00-2-2H7a2 2 0 00-2 2v12"></path></svg></div>`;
                    }
                  }}
                />
              ) : (
                <div className="w-full h-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
                  <Building2 className="h-4 w-4 text-primary" />
                </div>
              )}
            </div>
            
            {/* Title and Subtitle */}
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {headerTitle}
              </h1>
              {headerSubtitle && (
                <div className="text-xs text-gray-500">
                  {headerSubtitle}
                </div>
              )}
            </div>
          </div>

          {/* Right side - Actions */}
          <div className="flex items-center gap-4 flex-shrink-0">
            {/* Home Button */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                const targetRoute = getEffectiveHomeRoute();
                console.log('🏠 StandardizedHeader Home button clicked, navigating to:', targetRoute);
                navigate(targetRoute);
              }}
              className="flex items-center gap-2 h-8 px-3"
            >
              <Home className="h-3 w-3" />
              <span className="hidden sm:inline text-xs">Home</span>
            </Button>

            {/* User Info */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center space-x-3 cursor-pointer bg-gray-50 px-3 py-2 rounded-lg h-8">
                    <User className="h-3 w-3 text-gray-400" />
                    <div className="text-right hidden sm:block">
                      <div className="text-xs font-medium text-gray-900 capitalize">
                        {getRoleDisplay()}
                      </div>
                      <div className="text-xs text-gray-500 truncate max-w-24">
                        {user?.email}
                      </div>
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-center">
                    <p className="font-medium">{getRoleDisplay()}</p>
                    <p className="text-sm">{user?.email}</p>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Universal Entity Switcher - Positioned before exit */}
            <UniversalEntitySwitcher />

            {/* Sign Out Button */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleLogout} 
                    className="h-6 px-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                  >
                    <LogOut className="h-2.5 w-2.5" />
                    <span className="sr-only">Sign Out</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Sign Out</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StandardizedHeader;