import { useBackendQuery } from '../../hooks/useQueries';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Users, TrendingUp, Trash2, Recycle, Leaf, UserCheck } from 'lucide-react';

interface DashboardKPIs {
  totalHouseholds: bigint;
  todayCollectionPercentage: number;
  totalWetCollectedToday: number;
  totalDryCollectedToday: number;
  mrfRevenueMonthToDate: number;
  compostStock: number;
  activeWorkers: bigint;
}

export default function AdminDashboardPage() {
  const { data: kpis, isLoading } = useBackendQuery<DashboardKPIs>(
    ['dashboardKPIs'],
    (actor) => actor.getDashboardKPIs()
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Dashboard</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="animate-pulse">
                <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-muted rounded w-3/4"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: 'Total Households',
      value: kpis?.totalHouseholds.toString() || '0',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900',
    },
    {
      title: 'Today Collection %',
      value: `${kpis?.todayCollectionPercentage.toFixed(1) || '0'}%`,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900',
    },
    {
      title: 'Wet Collected Today (kg)',
      value: kpis?.totalWetCollectedToday.toFixed(1) || '0',
      icon: Trash2,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900',
    },
    {
      title: 'Dry Collected Today (kg)',
      value: kpis?.totalDryCollectedToday.toFixed(1) || '0',
      icon: Recycle,
      color: 'text-teal-600',
      bgColor: 'bg-teal-100 dark:bg-teal-900',
    },
    {
      title: 'MRF Revenue (MTD)',
      value: `₹${kpis?.mrfRevenueMonthToDate.toFixed(0) || '0'}`,
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900',
    },
    {
      title: 'Compost Stock (kg)',
      value: kpis?.compostStock.toFixed(1) || '0',
      icon: Leaf,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100 dark:bg-emerald-900',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Overview of waste management operations</p>
        </div>
      </div>

      <div className="relative w-full h-48 rounded-lg overflow-hidden mb-6">
        <img 
          src="/assets/generated/waste-dashboard-hero.dim_1600x900.png" 
          alt="Waste Management Operations" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center">
          <div className="px-8">
            <h2 className="text-3xl font-bold text-white mb-2">Municipal Operations</h2>
            <p className="text-white/90">Real-time monitoring and management</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
                <div className={`p-2 rounded-lg ${kpi.bgColor}`}>
                  <Icon className={`h-4 w-4 ${kpi.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{kpi.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="w-5 h-5" />
            Active Workers Today
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{kpis?.activeWorkers.toString() || '0'}</div>
          <p className="text-sm text-muted-foreground mt-1">Workers with activity today</p>
        </CardContent>
      </Card>
    </div>
  );
}
