import { useLocation } from "react-router-dom";
import { useAuth } from "@/shared/contexts/AuthContext";
import { useEntity } from "@/shared/contexts/EntityContext";
import StandardizedHeader from "./StandardizedHeader";

const CommonHeader = () => {
  const location = useLocation();
  const { user, role, privilegeLevel, getHomeRoute } = useAuth();
  const { entityName, selectedEntityId } = useEntity();

  // Determine header type based on route only, not user
  const getHeaderType = () => {
    // Platform admin routes (based on actual route structure in App.tsx)
    const platformRoutes = [
      '/dashboard',
      '/organizations', 
      '/pricing',
      '/settings',
      '/pets',
      '/users',
      '/subscriptions',
      '/profiles',
      '/emr',
      '/channel-partners',
      '/coupons'
    ];
    
    // Check if current path matches any platform admin route
    if (platformRoutes.some(route => 
      location.pathname === route || location.pathname.startsWith(`${route}/`)
    )) {
      return 'platform';
    }
    
    if (location.pathname.startsWith('/org-')) {
      return 'organization';
    }
    
    return 'entity';
  };

  // Get title based on route and context
  const getTitle = () => {
    if (location.pathname.startsWith('/hms-') && selectedEntityId && entityName) {
      return entityName;
    }
    return undefined; // Let StandardizedHeader use its defaults
  };

  return (
    <StandardizedHeader 
      type={getHeaderType()}
      title={getTitle()}
      homeRoute={getHomeRoute()}
    />
  );
};

export default CommonHeader;