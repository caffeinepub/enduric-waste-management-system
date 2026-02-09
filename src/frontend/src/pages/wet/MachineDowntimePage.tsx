import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function MachineDowntimePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Machine Downtime</h1>
      <Card>
        <CardHeader>
          <CardTitle>Downtime Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Machine downtime tracking coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
