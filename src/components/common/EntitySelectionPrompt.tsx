import { useAuth } from "@/shared/contexts/AuthContext";
import { useEntity } from "@/shared/contexts/EntityContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const EntitySelectionPrompt = ({ children }: { children: React.ReactNode }) => {
  const { privilegeLevel } = useAuth();
  const { selectedEntityId } = useEntity();
  const navigate = useNavigate();

  // Only show prompt for platform admins on HMS routes without entity selection
  const urlParams = new URLSearchParams(window.location.search);
  const entityIdFromUrl = urlParams.get('entityId');
  
  const shouldShowPrompt = 
    privilegeLevel === 'platform_admin' && 
    !selectedEntityId && 
    !entityIdFromUrl &&
    window.location.pathname.startsWith('/hms-');

  if (!shouldShowPrompt) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-orange-100 rounded-full w-fit">
            <AlertCircle className="h-6 w-6 text-orange-600" />
          </div>
          <CardTitle>Select a Hospital First</CardTitle>
          <CardDescription>
            You need to select a hospital or entity before accessing HMS features.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground">
            As a Platform Admin, you can access any hospital's HMS system, but you need to select one first.
          </div>
          
          <div className="space-y-2">
            <Button 
              onClick={() => navigate('/dashboard')} 
              className="w-full"
            >
              <Building className="h-4 w-4 mr-2" />
              Go to Platform Dashboard
            </Button>
            
            <div className="text-xs text-muted-foreground text-center">
              Select an organization, then choose a hospital to continue
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EntitySelectionPrompt;