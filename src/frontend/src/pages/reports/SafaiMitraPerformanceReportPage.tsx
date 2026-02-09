import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function SafaiMitraPerformanceReportPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Safai Mitra Performance Report</h1>
      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Performance report coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
