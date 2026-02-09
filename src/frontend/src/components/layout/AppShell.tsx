import { ReactNode } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { useAuthz } from '../../hooks/useAuthz';
import { useGetCallerUserProfile } from '../../hooks/useCurrentUserProfile';
import { AppRole } from '../../backend';
import LoginButton from '../auth/LoginButton';
import { 
  LayoutDashboard, 
  MapPin, 
  Home as HomeIcon, 
  Users, 
  ClipboardList, 
  CheckCircle, 
  BarChart3, 
  AlertCircle, 
  ThumbsUp, 
  Recycle, 
  DollarSign, 
  Leaf, 
  Droplets, 
  Wrench, 
  Megaphone, 
  Truck, 
  FileText 
} from 'lucide-react';

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const { appRole } = useAuthz();
  const { userProfile } = useGetCallerUserProfile();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  const adminLinks = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/wards', label: 'Wards', icon: MapPin },
    { path: '/admin/households', label: 'Households', icon: HomeIcon },
    { path: '/admin/roles', label: 'Role Assignment', icon: Users },
    { path: '/mrf/entries', label: 'MRF Entries', icon: Recycle },
    { path: '/mrf/sales', label: 'MRF Sales', icon: DollarSign },
    { path: '/wet/entries', label: 'Wet Waste', icon: Leaf },
    { path: '/wet/compost-sales', label: 'Compost Sales', icon: Droplets },
    { path: '/wet/downtime', label: 'Machine Downtime', icon: Wrench },
    { path: '/iec/activities', label: 'IEC Activities', icon: Megaphone },
    { path: '/vehicle/trips', label: 'Vehicle Trips', icon: Truck },
    { path: '/reports', label: 'Reports', icon: FileText },
  ];

  const supervisorLinks = [
    { path: '/supervisor/monitoring', label: 'Ward Monitoring', icon: BarChart3 },
    { path: '/supervisor/missed', label: 'Missed Households', icon: AlertCircle },
    { path: '/supervisor/attendance', label: 'Attendance', icon: CheckCircle },
    { path: '/supervisor/mrf-approval', label: 'MRF Approvals', icon: ThumbsUp },
    { path: '/mrf/entries', label: 'MRF Entries', icon: Recycle },
    { path: '/vehicle/trips', label: 'Vehicle Trips', icon: Truck },
    { path: '/reports', label: 'Reports', icon: FileText },
  ];

  const safaiMitraLinks = [
    { path: '/safai/tasks', label: 'Daily Tasks', icon: ClipboardList },
    { path: '/safai/collection', label: 'Collection Capture', icon: CheckCircle },
    { path: '/safai/end-day', label: 'End Day', icon: CheckCircle },
  ];

  const links = appRole === AppRole.admin ? adminLinks : appRole === AppRole.supervisor ? supervisorLinks : safaiMitraLinks;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <img src="/assets/generated/enduric-logo.dim_512x512.png" alt="Enduric" className="h-10 w-10" />
            <div>
              <h1 className="text-xl font-bold text-foreground">Enduric</h1>
              <p className="text-xs text-muted-foreground">Waste Management System</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {userProfile && (
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{userProfile.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{appRole}</p>
              </div>
            )}
            <LoginButton />
          </div>
        </div>
      </header>

      <div className="container flex gap-6 py-6">
        <aside className="w-64 shrink-0 hidden md:block">
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(link.path)
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>

      <footer className="border-t mt-12">
        <div className="container py-6 text-center text-sm text-muted-foreground">
          © 2026. Built with ❤️ using{' '}
          <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
