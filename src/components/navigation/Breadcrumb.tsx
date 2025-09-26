import React from 'react';
import { ArrowRight, Building2, Store, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { usePlatformData } from '@/shared/hooks/usePlatformData';
import { useAuth } from '@/shared/contexts/AuthContext';

const NavigationBreadcrumb: React.FC = () => {
  const navigate = useNavigate();
  const { selectedOrganization, selectedEntity } = usePlatformData();
  const { privilegeLevel } = useAuth();

  const isPlatformAdmin = privilegeLevel === 'platform_admin';

  return (
    <div className="flex items-center gap-2 text-sm bg-muted/30 p-3 rounded-lg border">
      {/* Platform Home Link (only for platform admins) */}
      {isPlatformAdmin && (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1 h-auto p-1 hover:bg-primary/10"
          >
            <Home className="h-4 w-4" />
            <span className="font-medium">Platform</span>
          </Button>
          
          {selectedOrganization && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
        </>
      )}

      {/* Organization */}
      {selectedOrganization && (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/org-home')}
            className="flex items-center gap-1 h-auto p-1 hover:bg-primary/10"
          >
            <Building2 className="h-4 w-4" />
            <span className="font-medium">{selectedOrganization.name}</span>
          </Button>
          
          {selectedEntity && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
        </>
      )}

      {/* Entity */}
      {selectedEntity && (
        <div className="flex items-center gap-1">
          {selectedEntity.type === 'hospital' ? (
            <Building2 className="h-4 w-4 text-primary" />
          ) : (
            <Store className="h-4 w-4 text-primary" />
          )}
          <span className="font-medium">{selectedEntity.name}</span>
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full ml-2">
            {selectedEntity.type}
          </span>
        </div>
      )}

      {/* No selection state */}
      {!selectedOrganization && !isPlatformAdmin && (
        <span className="text-muted-foreground">No organization selected</span>
      )}
    </div>
  );
};

export default NavigationBreadcrumb;