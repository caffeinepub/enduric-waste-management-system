import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet, Navigate } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useAuthz } from './hooks/useAuthz';
import { useGetCallerUserProfile } from './hooks/useCurrentUserProfile';
import { AppRole } from './backend';
import AppShell from './components/layout/AppShell';
import LoginButton from './components/auth/LoginButton';
import ProfileSetupModal from './components/auth/ProfileSetupModal';
import AccessNotConfigured from './components/auth/AccessNotConfigured';
import RequireAuth from './components/auth/RequireAuth';
import RequireAppRole from './components/auth/RequireAppRole';
import NotFound from './components/common/NotFound';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import WardsPage from './pages/admin/WardsPage';
import HouseholdsPage from './pages/admin/HouseholdsPage';
import HouseholdDetailPage from './pages/admin/HouseholdDetailPage';
import RoleAssignmentPage from './pages/admin/RoleAssignmentPage';
import CollectionCapturePage from './pages/safai/CollectionCapturePage';
import DailyTaskListPage from './pages/safai/DailyTaskListPage';
import EndDaySubmissionPage from './pages/safai/EndDaySubmissionPage';
import WardMonitoringPage from './pages/supervisor/WardMonitoringPage';
import MissedHouseholdsPage from './pages/supervisor/MissedHouseholdsPage';
import AttendancePage from './pages/supervisor/AttendancePage';
import MRFApprovalQueuePage from './pages/supervisor/MRFApprovalQueuePage';
import MRFEntriesPage from './pages/mrf/MRFEntriesPage';
import MRFSalesPage from './pages/mrf/MRFSalesPage';
import WetWasteEntriesPage from './pages/wet/WetWasteEntriesPage';
import CompostSalesPage from './pages/wet/CompostSalesPage';
import MachineDowntimePage from './pages/wet/MachineDowntimePage';
import IECActivitiesPage from './pages/iec/IECActivitiesPage';
import VehicleTripsPage from './pages/vehicle/VehicleTripsPage';
import ReportsHomePage from './pages/reports/ReportsHomePage';
import WardWiseCollectionReportPage from './pages/reports/WardWiseCollectionReportPage';
import SafaiMitraPerformanceReportPage from './pages/reports/SafaiMitraPerformanceReportPage';

function Layout() {
  const { identity } = useInternetIdentity();
  const { userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const { appRole } = useAuthz();

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;
  const showAccessNotConfigured = isAuthenticated && !profileLoading && isFetched && userProfile !== null && !appRole;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-orange-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center space-y-6 p-8">
          <img src="/assets/generated/enduric-logo.dim_512x512.png" alt="Enduric Logo" className="w-32 h-32 mx-auto" />
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Enduric Waste Management</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">Municipal Sanitation Operations Platform</p>
          <LoginButton />
        </div>
      </div>
    );
  }

  if (showProfileSetup) {
    return <ProfileSetupModal />;
  }

  if (showAccessNotConfigured) {
    return <AccessNotConfigured />;
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

function IndexRedirect() {
  const { appRole } = useAuthz();
  
  if (appRole === AppRole.admin) {
    return <Navigate to="/admin/dashboard" />;
  } else if (appRole === AppRole.supervisor) {
    return <Navigate to="/supervisor/monitoring" />;
  } else if (appRole === AppRole.safaiMitra) {
    return <Navigate to="/safai/tasks" />;
  }
  
  return <AccessNotConfigured />;
}

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: IndexRedirect,
});

// Admin routes
const adminDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/dashboard',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin]}>
        <AdminDashboardPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const wardsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/wards',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin]}>
        <WardsPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const householdsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/households',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin]}>
        <HouseholdsPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const householdDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/households/$householdId',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin]}>
        <HouseholdDetailPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const roleAssignmentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/roles',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin]}>
        <RoleAssignmentPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

// Safai Mitra routes
const collectionCaptureRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/safai/collection',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.safaiMitra]}>
        <CollectionCapturePage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const dailyTaskListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/safai/tasks',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.safaiMitra]}>
        <DailyTaskListPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const endDayRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/safai/end-day',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.safaiMitra]}>
        <EndDaySubmissionPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

// Supervisor routes
const wardMonitoringRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/supervisor/monitoring',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.supervisor, AppRole.admin]}>
        <WardMonitoringPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const missedHouseholdsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/supervisor/missed',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.supervisor, AppRole.admin]}>
        <MissedHouseholdsPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const attendanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/supervisor/attendance',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.supervisor, AppRole.admin]}>
        <AttendancePage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const mrfApprovalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/supervisor/mrf-approval',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.supervisor, AppRole.admin]}>
        <MRFApprovalQueuePage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

// MRF routes
const mrfEntriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mrf/entries',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin, AppRole.supervisor]}>
        <MRFEntriesPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const mrfSalesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mrf/sales',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin, AppRole.supervisor]}>
        <MRFSalesPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

// Wet Waste routes
const wetWasteEntriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/wet/entries',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin]}>
        <WetWasteEntriesPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const compostSalesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/wet/compost-sales',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin]}>
        <CompostSalesPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const machineDowntimeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/wet/downtime',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin]}>
        <MachineDowntimePage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

// IEC routes
const iecActivitiesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/iec/activities',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin]}>
        <IECActivitiesPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

// Vehicle routes
const vehicleTripsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/vehicle/trips',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin, AppRole.supervisor]}>
        <VehicleTripsPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

// Reports routes
const reportsHomeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reports',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin, AppRole.supervisor]}>
        <ReportsHomePage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const wardWiseReportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reports/ward-wise',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin, AppRole.supervisor]}>
        <WardWiseCollectionReportPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const performanceReportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reports/performance',
  component: () => (
    <RequireAuth>
      <RequireAppRole allowedRoles={[AppRole.admin, AppRole.supervisor]}>
        <SafaiMitraPerformanceReportPage />
      </RequireAppRole>
    </RequireAuth>
  ),
});

const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '*',
  component: NotFound,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  adminDashboardRoute,
  wardsRoute,
  householdsRoute,
  householdDetailRoute,
  roleAssignmentRoute,
  collectionCaptureRoute,
  dailyTaskListRoute,
  endDayRoute,
  wardMonitoringRoute,
  missedHouseholdsRoute,
  attendanceRoute,
  mrfApprovalRoute,
  mrfEntriesRoute,
  mrfSalesRoute,
  wetWasteEntriesRoute,
  compostSalesRoute,
  machineDowntimeRoute,
  iecActivitiesRoute,
  vehicleTripsRoute,
  reportsHomeRoute,
  wardWiseReportRoute,
  performanceReportRoute,
  notFoundRoute,
]);

const router = createRouter({ routeTree });

export default function App() {
  return <RouterProvider router={router} />;
}
