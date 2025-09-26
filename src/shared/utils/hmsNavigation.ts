import { NavigateFunction } from 'react-router-dom';

// HMS Navigation Routes
export const HMS_ROUTES = {
  HOME: '/hms-home',
  OUTPATIENT: '/hms-outpatient',
  INPATIENT: '/hms-inpatient',
  EMR: '/hms-emr',
  PHARMACY: '/hms-pharmacy',
  DIAGNOSTIC: '/hms-diagnostic',
  OPERATION_THEATER: '/hms-operation-theater',
  FINANCIAL: '/financial',
  HR: '/hr',
  RETAIL: '/physical-store',
  
  ESTORE: '/hms-estore',
  CHAT: '/hms-chat',
  CONFIGURATION: '/hms-config-admin',
  FACILITY: '/hms-facility',
  PURCHASING: '/hms-purchasing',
  ROSTER: '/hms-roster-management',
  CONSULTATION: '/hms-consultation',
} as const;

// HMS Sub-routes
export const HMS_SUB_ROUTES = {
  HR: {
    HOME: '/hr',
    DASHBOARD: '/hr/dashboard',
    STAFF: '/hr/staff',
    STAFF_MANAGEMENT: '/hr/staff',
    ATTENDANCE: '/hr/attendance',
    PERFORMANCE: '/hr/performance',
    RECORDS: '/hr/records',
    ROSTER: '/hr/roster',
  },
  FINANCIAL: {
    HOME: '/financial',
    DASHBOARD: '/financial/dashboard',
    REVENUE: '/financial/revenue',
    EXPENSES: '/financial/expenses',
    PAYMENTS: '/financial/payments',
    REPORTS: '/financial/reports',
    BUDGETS: '/financial/budgets',
  },
  PLATFORM: {
    ADMIN: '/platform-admin',
    EMR: '/platform-emr',
    PETS: '/platform-pets',
    ENTITY_PRIVILEGES: '/platform-entity-privileges',
  },
  ORGANIZATION: {
    SETTINGS: '/org-home',
    SETUP: '/org-setup',
  },
} as const;

// Navigation helpers
export const navigateToHMS = (navigate: NavigateFunction, route: string) => {
  navigate(route);
};

export const navigateBack = (navigate: NavigateFunction, fallbackRoute: string = HMS_ROUTES.HOME) => {
  if (window.history.length > 1) {
    navigate(-1);
  } else {
    navigate(fallbackRoute);
  }
};

// Breadcrumb generation
export interface BreadcrumbItem {
  label: string;
  route?: string;
  active?: boolean;
}

export const generateHMSBreadcrumbs = (currentRoute: string): BreadcrumbItem[] => {
  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'HMS Home', route: HMS_ROUTES.HOME }
  ];

  // Add specific breadcrumbs based on current route
  switch (currentRoute) {
    case HMS_SUB_ROUTES.HR.DASHBOARD:
      breadcrumbs.push({ label: 'Human Resources', active: true });
      break;
    case HMS_SUB_ROUTES.HR.STAFF_MANAGEMENT:
      breadcrumbs.push(
        { label: 'Human Resources', route: HMS_SUB_ROUTES.HR.DASHBOARD },
        { label: 'Staff Management', active: true }
      );
      break;
    case HMS_SUB_ROUTES.HR.ATTENDANCE:
      breadcrumbs.push(
        { label: 'Human Resources', route: HMS_SUB_ROUTES.HR.DASHBOARD },
        { label: 'Attendance', active: true }
      );
      break;
    case HMS_ROUTES.OUTPATIENT:
      breadcrumbs.push({ label: 'Outpatient', active: true });
      break;
    case HMS_ROUTES.INPATIENT:
      breadcrumbs.push({ label: 'Inpatient', active: true });
      break;
    case HMS_ROUTES.PHARMACY:
      breadcrumbs.push({ label: 'Pharmacy', active: true });
      break;
    case HMS_ROUTES.EMR:
      breadcrumbs.push({ label: 'EMR', active: true });
      break;
    case HMS_ROUTES.FINANCIAL:
      breadcrumbs.push({ label: 'Financial', active: true });
      break;
    default:
      // For unknown routes, just mark current as active
      breadcrumbs[breadcrumbs.length - 1].active = true;
  }

  return breadcrumbs;
};

// Route validation
export const isValidHMSRoute = (route: string): boolean => {
  const allRoutes = [
    ...Object.values(HMS_ROUTES),
    ...Object.values(HMS_SUB_ROUTES.HR),
    ...Object.values(HMS_SUB_ROUTES.PLATFORM),
    ...Object.values(HMS_SUB_ROUTES.ORGANIZATION),
  ];
  
  return allRoutes.includes(route as any);
};

// Get parent route
export const getParentRoute = (currentRoute: string): string => {
  // HR sub-routes
  if (Object.values(HMS_SUB_ROUTES.HR).includes(currentRoute as any)) {
    return currentRoute === HMS_SUB_ROUTES.HR.DASHBOARD ? HMS_ROUTES.HOME : HMS_SUB_ROUTES.HR.DASHBOARD;
  }
  
  // Platform sub-routes
  if (Object.values(HMS_SUB_ROUTES.PLATFORM).includes(currentRoute as any)) {
    return HMS_SUB_ROUTES.PLATFORM.ADMIN;
  }
  
  // Organization sub-routes
  if (Object.values(HMS_SUB_ROUTES.ORGANIZATION).includes(currentRoute as any)) {
    return HMS_ROUTES.HOME;
  }
  
  // Main HMS routes go back to home
  return HMS_ROUTES.HOME;
};