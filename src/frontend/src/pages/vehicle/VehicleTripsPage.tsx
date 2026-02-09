import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function VehicleTripsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Vehicle Trips</h1>
      <Card>
        <CardHeader>
          <CardTitle>Trip Records</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Vehicle trips coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
