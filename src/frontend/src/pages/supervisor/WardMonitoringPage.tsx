import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function WardMonitoringPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Ward Monitoring</h1>
      <Card>
        <CardHeader>
          <CardTitle>Collection Status</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Ward monitoring coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
