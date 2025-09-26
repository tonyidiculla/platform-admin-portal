import { Suspense, lazy } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PawPrint, FileText } from "lucide-react";
import GlobalPetManagement from "@/components/GlobalPetManagement";

// Only lazy load species management
const PetSpeciesManager = lazy(() => import("@/components/PetSpeciesManager"));

const PetsPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pet Management</h1>
          <p className="text-muted-foreground mt-1">Manage global pet directory, species, and breed information</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PawPrint className="h-5 w-5" />
            Pet & Species Management
          </CardTitle>
          <CardDescription>
            Manage the global pet directory, track pet ownership, and configure species, breeds, and variants across all organizations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="directory" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="directory" className="flex items-center gap-2">
                <PawPrint className="h-4 w-4" />
                Pet Directory & Ownership
              </TabsTrigger>
              <TabsTrigger value="species" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Species, Breeds & Variants
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="directory" forceMount className="data-[state=inactive]:hidden">
              <GlobalPetManagement />
            </TabsContent>
            
            <TabsContent value="species">
              <Suspense fallback={
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mr-3"></div>
                  <span>Loading species management...</span>
                </div>
              }>
                <PetSpeciesManager />
              </Suspense>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      </div>
    </div>
  );
};

export default PetsPage;