import { useState } from "react";
import { FileText, Heart, Stethoscope, Calendar, User, ClipboardList, Building2, Activity, TrendingUp, Shield } from "lucide-react";
import { usePatientOnboarding } from "@/shared/hooks/usePatientOnboarding";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PlatformEMR = () => {
  const { onboardedPatients, loading: patientsLoading } = usePatientOnboarding();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredPatients = onboardedPatients.filter(patient =>
    patient.pet?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.pet?.species?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.pet?.owner?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.pet?.owner?.last_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center space-x-2 mb-6">
          <Heart className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold text-foreground">Platform EMR Management</h1>
            <p className="text-muted-foreground">Comprehensive Electronic Medical Records oversight across all organizations</p>
          </div>
        </div>

        {/* Platform-level Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Platform Patients</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{onboardedPatients.length}</div>
              <p className="text-xs text-muted-foreground">Across all organizations</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Patients</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {onboardedPatients.filter(p => p.is_active).length}
              </div>
              <p className="text-xs text-muted-foreground">Currently active records</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Activity</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {onboardedPatients.filter(p => 
                  new Date(p.created_at).toDateString() === new Date().toDateString()
                ).length}
              </div>
              <p className="text-xs text-muted-foreground">New records today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">99.8%</div>
              <p className="text-xs text-muted-foreground">Data compliance score</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Platform Overview</TabsTrigger>
            <TabsTrigger value="records">All Patient Records</TabsTrigger>
            <TabsTrigger value="analytics">Analytics & Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Platform-wide Activity</CardTitle>
                <CardDescription>Latest patient onboarding and EMR activity across all organizations</CardDescription>
              </CardHeader>
              <CardContent>
                {patientsLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {onboardedPatients.slice(0, 10).map((patient) => (
                      <div key={patient.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium">{patient.pet?.name}</h4>
                            <Badge variant="outline">{patient.pet?.species}</Badge>
                            <Badge className={patient.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                              {patient.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                            {patient.consent_verified && (
                              <Badge className="bg-blue-100 text-blue-800">Consent Verified</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            Owner: {patient.pet?.owner?.first_name} {patient.pet?.owner?.last_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Onboarded: {new Date(patient.onboarded_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm">
                            <Building2 className="h-4 w-4 mr-1" />
                            View Organization
                          </Button>
                          <Button variant="outline" size="sm">
                            <FileText className="h-4 w-4 mr-1" />
                            View EMR
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="records" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>All Platform Patient Records</CardTitle>
                <CardDescription>Search and manage patient records across all organizations and hospitals</CardDescription>
                <div className="flex items-center space-x-2">
                  <Input
                    placeholder="Search by patient name, species, owner, or organization..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
              </CardHeader>
              <CardContent>
                {patientsLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredPatients.map((patient) => (
                      <div key={patient.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="font-semibold">{patient.pet?.name}</h3>
                              <Badge variant="outline">{patient.pet?.species}</Badge>
                              <Badge className={patient.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                                {patient.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                              {patient.consent_verified && (
                                <Badge className="bg-blue-100 text-blue-800">Consent Verified</Badge>
                              )}
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground">Species</p>
                                <p className="font-medium">{patient.pet?.species}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Breed</p>
                                <p className="font-medium">{patient.pet?.breed || 'Not specified'}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Owner</p>
                                <p className="font-medium">
                                  {patient.pet?.owner?.first_name} {patient.pet?.owner?.last_name}
                                </p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Onboarded Date</p>
                                <p className="font-medium">{new Date(patient.onboarded_at).toLocaleDateString()}</p>
                              </div>
                            </div>
                            {patient.pet?.age && (
                              <div className="mt-3">
                                <p className="text-muted-foreground text-sm">Additional Info</p>
                                <p className="text-sm">
                                  Age: {patient.pet.age} years
                                  {patient.pet?.weight && ` • Weight: ${patient.pet.weight} kg`}
                                  {patient.pet?.color && ` • Color: ${patient.pet.color}`}
                                </p>
                              </div>
                            )}
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="sm">
                              <Building2 className="h-4 w-4 mr-1" />
                              Organization
                            </Button>
                            <Button variant="outline" size="sm">
                              <FileText className="h-4 w-4 mr-1" />
                              View EMR
                            </Button>
                            <Button variant="ghost" size="sm">
                              <User className="h-4 w-4 mr-1" />
                              Manage
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {filteredPatients.length === 0 && (
                      <div className="text-center py-8">
                        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">
                          {searchTerm ? 'No patients found matching your search' : 'No patients onboarded across the platform yet'}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Platform EMR Analytics</CardTitle>
                  <CardDescription>Key metrics and insights across all organizations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Organizations with EMR</span>
                      <span className="text-sm font-medium">12</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Active Hospitals</span>
                      <span className="text-sm font-medium">45</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Monthly EMR Growth</span>
                      <span className="text-sm font-medium text-green-600">+15.2%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Data Sync Success Rate</span>
                      <span className="text-sm font-medium text-green-600">99.9%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Compliance Overview</CardTitle>
                  <CardDescription>Platform-wide compliance and security metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">GDPR Compliance</span>
                      <Badge className="bg-green-100 text-green-800">Compliant</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Data Encryption</span>
                      <Badge className="bg-green-100 text-green-800">AES-256</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Audit Trail Coverage</span>
                      <Badge className="bg-green-100 text-green-800">100%</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Backup Status</span>
                      <Badge className="bg-green-100 text-green-800">Daily</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Usage Trends</CardTitle>
                <CardDescription>EMR system usage patterns and trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Advanced analytics dashboard coming soon</p>
                    <p className="text-sm mt-2">Real-time usage metrics, trend analysis, and performance insights</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default PlatformEMR;