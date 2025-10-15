import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/shared/contexts/AuthContext";
import { OrganizationProvider } from "@/shared/contexts/OrganizationContext";
import { EntityProvider } from "@/shared/contexts/EntityContext";

import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import PlatformAuth from "./features/auth/LoginPage";
import AuthSuccess from "./pages/auth/AuthSuccess";
import RootRedirect from "./components/auth/RootRedirect";
import PlatformOrganizations from "./features/organizations/OrganizationsPage";
import PlatformPricingNew from "./features/pricing/PricingPage";
import PlatformSettings from "./features/settings/SettingsPage";
import PetsPage from "./features/pets/PetsPage";
import PlatformUserManagement from "./features/users/UsersPage";
import PlatformSubscriptions from "./features/subscriptions/SubscriptionsPage";
import PlatformProfiles from "./features/users/ProfilesPage";
import PlatformEMR from "./features/emr/EMRPage";
import ChannelPartnersPage from "./features/channel-partners/ChannelPartners";
import CouponsPage from "./features/coupons/Coupons";
import PlatformSystemManagement from "./components/PlatformSystemManagement";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <OrganizationProvider>
            <EntityProvider>
              <Routes>
                {/* Public routes */}
                <Route path="/auth" element={<PlatformAuth />} />
                <Route path="/auth/success" element={<AuthSuccess />} />
                
                {/* Root route with proper conditional redirect */}
                <Route path="/" element={<RootRedirect />} />
                <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
                <Route path="/organizations" element={<Layout><PlatformOrganizations /></Layout>} />
                <Route path="/pricing" element={<Layout><PlatformPricingNew /></Layout>} />
                <Route path="/settings" element={<Layout><PlatformSettings /></Layout>} />
                <Route path="/pets" element={<Layout><PetsPage /></Layout>} />
                <Route path="/users" element={<Layout><PlatformUserManagement /></Layout>} />
                <Route path="/subscriptions" element={<Layout><PlatformSubscriptions /></Layout>} />
                <Route path="/profiles" element={<Layout><PlatformProfiles /></Layout>} />
                <Route path="/emr" element={<Layout><PlatformEMR /></Layout>} />
                <Route path="/channel-partners" element={<Layout><ChannelPartnersPage /></Layout>} />
                <Route path="/coupons" element={<Layout><CouponsPage /></Layout>} />
                <Route path="/platform-system" element={<Layout><PlatformSystemManagement /></Layout>} />
              </Routes>
            </EntityProvider>
          </OrganizationProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
